import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { AssignmentsService } from './assignments.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AssignmentsService', () => {
  let service: AssignmentsService;

  const mockTransaction = {
    resident: {
      findUnique: jest.fn(),
    },
    unit: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    unitAssignment: {
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    unitOwnership: {
      findFirst: jest.fn(),
    },
  };

  const mockPrisma = {
    $transaction: jest.fn(),
  };

  const resident = {
    id: 1,
    firstName: 'Wanjiku',
    lastName: 'Kamau',
  };

  const unit = {
    id: 1,
    status: 'VACANT',
  };

  beforeEach(() => {
    jest.clearAllMocks();

    mockPrisma.$transaction.mockImplementation(
      async (callback: (transaction: typeof mockTransaction) => Promise<unknown>) =>
        callback(mockTransaction),
    );

    service = new AssignmentsService(
      mockPrisma as unknown as PrismaService,
    );
  });

  describe('create', () => {
    it('should reject an assignment when the resident does not exist', async () => {
      mockTransaction.resident.findUnique.mockResolvedValue(null);

      await expect(
        service.create({
          residentId: 99,
          unitId: 1,
          occupancyType: 'TENANT',
          monthlyRent: 15000,
        }),
      ).rejects.toThrow(NotFoundException);

      expect(mockTransaction.unitAssignment.create).not.toHaveBeenCalled();
    });

    it('should reject an assignment when the unit does not exist', async () => {
      mockTransaction.resident.findUnique.mockResolvedValue(resident);
      mockTransaction.unit.findUnique.mockResolvedValue(null);

      await expect(
        service.create({
          residentId: 1,
          unitId: 99,
          occupancyType: 'TENANT',
          monthlyRent: 15000,
        }),
      ).rejects.toThrow(NotFoundException);

      expect(mockTransaction.unitAssignment.create).not.toHaveBeenCalled();
    });

    it('should reject occupancy of a unit under maintenance', async () => {
      mockTransaction.resident.findUnique.mockResolvedValue(resident);
      mockTransaction.unit.findUnique.mockResolvedValue({
        ...unit,
        status: 'UNDER_MAINTENANCE',
      });

      await expect(
        service.create({
          residentId: 1,
          unitId: 1,
          occupancyType: 'TENANT',
          monthlyRent: 15000,
        }),
      ).rejects.toThrow(ConflictException);

      expect(mockTransaction.unitAssignment.create).not.toHaveBeenCalled();
    });

    it('should reject a second active occupancy assignment', async () => {
      mockTransaction.resident.findUnique.mockResolvedValue(resident);
      mockTransaction.unit.findUnique.mockResolvedValue(unit);
      mockTransaction.unitAssignment.findFirst.mockResolvedValue({
        id: 10,
        unitId: 1,
        endDate: null,
      });

      await expect(
        service.create({
          residentId: 1,
          unitId: 1,
          occupancyType: 'TENANT',
          monthlyRent: 15000,
        }),
      ).rejects.toThrow(ConflictException);

      expect(mockTransaction.unitAssignment.create).not.toHaveBeenCalled();
    });

    it('should reject an owner-occupier who is not the registered owner', async () => {
      mockTransaction.resident.findUnique.mockResolvedValue(resident);
      mockTransaction.unit.findUnique.mockResolvedValue(unit);
      mockTransaction.unitAssignment.findFirst.mockResolvedValue(null);
      mockTransaction.unitOwnership.findFirst.mockResolvedValue(null);

      await expect(
        service.create({
          residentId: 1,
          unitId: 1,
          occupancyType: 'OWNER_OCCUPIER',
        }),
      ).rejects.toThrow(ConflictException);

      expect(mockTransaction.unitAssignment.create).not.toHaveBeenCalled();
    });

    it('should reject a tenant with zero or invalid monthly rent', async () => {
      mockTransaction.resident.findUnique.mockResolvedValue(resident);
      mockTransaction.unit.findUnique.mockResolvedValue(unit);
      mockTransaction.unitAssignment.findFirst.mockResolvedValue(null);

      await expect(
        service.create({
          residentId: 1,
          unitId: 1,
          occupancyType: 'TENANT',
          monthlyRent: 0,
        }),
      ).rejects.toThrow(BadRequestException);

      expect(mockTransaction.unitAssignment.create).not.toHaveBeenCalled();
    });

    it('should create a valid tenant assignment and mark the unit occupied', async () => {
      const assignment = {
        id: 20,
        residentId: 1,
        unitId: 1,
        occupancyType: 'TENANT',
        monthlyRent: 15000,
      };

      mockTransaction.resident.findUnique.mockResolvedValue(resident);
      mockTransaction.unit.findUnique.mockResolvedValue(unit);
      mockTransaction.unitAssignment.findFirst.mockResolvedValue(null);
      mockTransaction.unitAssignment.create.mockResolvedValue(assignment);
      mockTransaction.unit.update.mockResolvedValue({
        ...unit,
        status: 'OCCUPIED',
      });

      const result = await service.create({
        residentId: 1,
        unitId: 1,
        occupancyType: 'TENANT',
        monthlyRent: 15000,
      });

      expect(result).toEqual(assignment);
      expect(mockTransaction.unitAssignment.create).toHaveBeenCalled();
      expect(mockTransaction.unit.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { status: 'OCCUPIED' },
      });
    });

    it('should reject an owner-occupier with a monthly rental amount', async () => {
      mockTransaction.resident.findUnique.mockResolvedValue(resident);
      mockTransaction.unit.findUnique.mockResolvedValue(unit);
      mockTransaction.unitAssignment.findFirst.mockResolvedValue(null);
      mockTransaction.unitOwnership.findFirst.mockResolvedValue({
        id: 1,
        residentId: 1,
        unitId: 1,
        endDate: null,
      });

      await expect(
        service.create({
          residentId: 1,
          unitId: 1,
          occupancyType: 'OWNER_OCCUPIER',
          monthlyRent: 15000,
        }),
      ).rejects.toThrow(BadRequestException);

      expect(mockTransaction.unitAssignment.create).not.toHaveBeenCalled();
    });
  });

  describe('endAssignment', () => {
    it('should reject an assignment that does not exist', async () => {
      mockTransaction.unitAssignment.findUnique.mockResolvedValue(null);

      await expect(
        service.endAssignment(99),
      ).rejects.toThrow(NotFoundException);
    });

    it('should reject an assignment that has already ended', async () => {
      mockTransaction.unitAssignment.findUnique.mockResolvedValue({
        id: 20,
        unitId: 1,
        startDate: new Date('2026-01-01'),
        endDate: new Date('2026-02-01'),
      });

      await expect(
        service.endAssignment(20),
      ).rejects.toThrow(ConflictException);
    });

    it('should end an active assignment and mark the unit vacant', async () => {
      const assignment = {
        id: 20,
        unitId: 1,
        startDate: new Date('2026-01-01'),
        endDate: null,
      };

      const updatedAssignment = {
        ...assignment,
        endDate: new Date(),
      };

      mockTransaction.unitAssignment.findUnique.mockResolvedValue(assignment);
      mockTransaction.unitAssignment.update.mockResolvedValue(
        updatedAssignment,
      );
      mockTransaction.unit.findUnique.mockResolvedValue({
        ...unit,
        status: 'OCCUPIED',
      });
      mockTransaction.unit.update.mockResolvedValue({
        ...unit,
        status: 'VACANT',
      });

      const result = await service.endAssignment(20);

      expect(result).toEqual(updatedAssignment);
      expect(mockTransaction.unitAssignment.update).toHaveBeenCalled();
      expect(mockTransaction.unit.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { status: 'VACANT' },
      });
    });
  });
});