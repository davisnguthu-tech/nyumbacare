
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { OwnershipsService } from './ownerships.service';
import { PrismaService } from '../prisma/prisma.service';

describe('OwnershipsService', () => {
  let service: OwnershipsService;

  const mockTransaction = {
    unitOwnership: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      create: jest.fn(),
    },
    resident: {
      findUnique: jest.fn(),
    },
    unit: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    unitAssignment: {
      findFirst: jest.fn(),
      update: jest.fn(),
    },
  };

  const mockPrisma = {
    unitOwnership: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    unit: {
      findUnique: jest.fn(),
    },
    resident: {
      findUnique: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  const resident = {
    id: 3,
    userId: 7,
  };

  const newOwner = {
    id: 6,
    userId: 9,
  };

  const unit = {
    id: 4,
    unitNumber: 'A-004',
    status: 'OCCUPIED',
  };

  const ownership = {
    id: 10,
    residentId: 3,
    unitId: 4,
    startDate: new Date('2026-01-01T00:00:00+03:00'),
    endDate: null,
  };

  beforeEach(() => {
    jest.resetAllMocks();

    mockPrisma.$transaction.mockImplementation(
      async (
        callback: (transaction: typeof mockTransaction) => Promise<unknown>,
      ) => callback(mockTransaction),
    );

    service = new OwnershipsService(
      mockPrisma as unknown as PrismaService,
    );
  });

  describe('findAll', () => {
    it('should retrieve all ownership records', async () => {
      mockPrisma.unitOwnership.findMany.mockResolvedValue([ownership]);

      const result = await service.findAll();

      expect(result).toEqual([ownership]);

      expect(mockPrisma.unitOwnership.findMany).toHaveBeenCalledWith({
        include: {
          resident: true,
          unit: {
            include: {
              building: true,
            },
          },
        },
        orderBy: {
          startDate: 'desc',
        },
      });
    });
  });

  describe('findByUnit', () => {
    it('should retrieve ownership history for an existing unit', async () => {
      mockPrisma.unit.findUnique.mockResolvedValue(unit);
      mockPrisma.unitOwnership.findMany.mockResolvedValue([ownership]);

      const result = await service.findByUnit(4);

      expect(result).toEqual([ownership]);

      expect(mockPrisma.unit.findUnique).toHaveBeenCalledWith({
        where: { id: 4 },
      });

      expect(mockPrisma.unitOwnership.findMany).toHaveBeenCalledWith({
        where: { unitId: 4 },
        include: {
          resident: true,
          unit: {
            include: {
              building: true,
            },
          },
        },
        orderBy: {
          startDate: 'desc',
        },
      });
    });

    it('should reject a unit that does not exist', async () => {
      mockPrisma.unit.findUnique.mockResolvedValue(null);

      await expect(
        service.findByUnit(99),
      ).rejects.toThrow(NotFoundException);

      expect(mockPrisma.unitOwnership.findMany).not.toHaveBeenCalled();
    });
  });

  describe('create', () => {
    it('should reject a resident that does not exist', async () => {
      mockPrisma.resident.findUnique.mockResolvedValue(null);

      await expect(
        service.create({
          residentId: 99,
          unitId: 4,
        }),
      ).rejects.toThrow(NotFoundException);

      expect(mockPrisma.unit.findUnique).not.toHaveBeenCalled();
    });

    it('should reject a unit that does not exist', async () => {
      mockPrisma.resident.findUnique.mockResolvedValue(resident);
      mockPrisma.unit.findUnique.mockResolvedValue(null);

      await expect(
        service.create({
          residentId: 3,
          unitId: 99,
        }),
      ).rejects.toThrow(NotFoundException);

      expect(mockPrisma.unitOwnership.findFirst).not.toHaveBeenCalled();
    });

    it('should reject a unit that already has an active ownership record', async () => {
      mockPrisma.resident.findUnique.mockResolvedValue(resident);
      mockPrisma.unit.findUnique.mockResolvedValue(unit);
      mockPrisma.unitOwnership.findFirst.mockResolvedValue(ownership);

      await expect(
        service.create({
          residentId: 3,
          unitId: 4,
        }),
      ).rejects.toThrow(ConflictException);

      expect(mockPrisma.unitOwnership.create).not.toHaveBeenCalled();
    });

    it('should create an ownership record with a supplied Nairobi start date', async () => {
      mockPrisma.resident.findUnique.mockResolvedValue(resident);
      mockPrisma.unit.findUnique.mockResolvedValue(unit);
      mockPrisma.unitOwnership.findFirst.mockResolvedValue(null);
      mockPrisma.unitOwnership.create.mockResolvedValue(ownership);

      const result = await service.create({
        residentId: 3,
        unitId: 4,
        startDate: '2026-01-01',
      });

      expect(result).toEqual(ownership);

      expect(mockPrisma.unitOwnership.create).toHaveBeenCalledWith({
        data: {
          residentId: 3,
          unitId: 4,
          startDate: new Date('2026-01-01T00:00:00+03:00'),
        },
        include: {
          resident: true,
          unit: {
            include: {
              building: true,
            },
          },
        },
      });
    });

    it('should create an ownership record with the current date when no start date is supplied', async () => {
      mockPrisma.resident.findUnique.mockResolvedValue(resident);
      mockPrisma.unit.findUnique.mockResolvedValue(unit);
      mockPrisma.unitOwnership.findFirst.mockResolvedValue(null);
      mockPrisma.unitOwnership.create.mockResolvedValue(ownership);

      const beforeCreation = new Date();

      await service.create({
        residentId: 3,
        unitId: 4,
      });

      const afterCreation = new Date();
      const createCall = mockPrisma.unitOwnership.create.mock.calls[0][0];

      expect(createCall.data.residentId).toBe(3);
      expect(createCall.data.unitId).toBe(4);
      expect(createCall.data.startDate).toBeInstanceOf(Date);

      expect(createCall.data.startDate.getTime()).toBeGreaterThanOrEqual(
        beforeCreation.getTime(),
      );

      expect(createCall.data.startDate.getTime()).toBeLessThanOrEqual(
        afterCreation.getTime(),
      );
    });
  });

  describe('transferOwnership', () => {
    const transferDate = '2026-12-09';

    beforeEach(() => {
      mockTransaction.unitOwnership.findUnique.mockResolvedValue(ownership);
      mockTransaction.unitOwnership.findFirst.mockResolvedValue(ownership);
      mockTransaction.resident.findUnique.mockResolvedValue(newOwner);
      mockTransaction.unit.findUnique.mockResolvedValue(unit);
      mockTransaction.unitAssignment.findFirst.mockResolvedValue(null);

      mockTransaction.unitOwnership.update.mockResolvedValue({
        ...ownership,
        endDate: new Date(`${transferDate}T00:00:00+03:00`),
      });

      mockTransaction.unitOwnership.create.mockResolvedValue({
        id: 11,
        residentId: 6,
        unitId: 4,
        startDate: new Date(`${transferDate}T00:00:00+03:00`),
      });
    });

    it('should reject an ownership record that does not exist', async () => {
      mockTransaction.unitOwnership.findUnique.mockResolvedValue(null);

      await expect(
        service.transferOwnership(99, {
          residentId: 6,
          startDate: transferDate,
        }),
      ).rejects.toThrow(NotFoundException);

      expect(mockTransaction.unitOwnership.create).not.toHaveBeenCalled();
    });

    it('should reject an ownership record that has already ended', async () => {
      mockTransaction.unitOwnership.findUnique.mockResolvedValue({
        ...ownership,
        endDate: new Date('2026-06-01'),
      });

      await expect(
        service.transferOwnership(10, {
          residentId: 6,
          startDate: transferDate,
        }),
      ).rejects.toThrow(ConflictException);

      expect(mockTransaction.unitOwnership.create).not.toHaveBeenCalled();
    });

    it('should reject a transfer to the current owner', async () => {
      await expect(
        service.transferOwnership(10, {
          residentId: 3,
          startDate: transferDate,
        }),
      ).rejects.toThrow(BadRequestException);

      expect(mockTransaction.unitOwnership.update).not.toHaveBeenCalled();
      expect(mockTransaction.unitOwnership.create).not.toHaveBeenCalled();
    });

    it('should reject a new owner who does not exist', async () => {
      mockTransaction.resident.findUnique.mockResolvedValue(null);

      await expect(
        service.transferOwnership(10, {
          residentId: 99,
          startDate: transferDate,
        }),
      ).rejects.toThrow(NotFoundException);

      expect(mockTransaction.unitOwnership.update).not.toHaveBeenCalled();
    });

    it('should reject a transfer date before the current ownership began', async () => {
      await expect(
        service.transferOwnership(10, {
          residentId: 6,
          startDate: '2025-12-31',
        }),
      ).rejects.toThrow(BadRequestException);

      expect(mockTransaction.unitOwnership.update).not.toHaveBeenCalled();
    });

    it('should reject a transfer when the ownership is no longer active for the unit', async () => {
      mockTransaction.unitOwnership.findFirst.mockResolvedValue({
        ...ownership,
        id: 99,
      });

      await expect(
        service.transferOwnership(10, {
          residentId: 6,
          startDate: transferDate,
        }),
      ).rejects.toThrow(ConflictException);

      expect(mockTransaction.unitOwnership.update).not.toHaveBeenCalled();
    });

    it('should transfer ownership and preserve an existing tenant assignment', async () => {
      const tenantAssignment = {
        id: 20,
        residentId: 8,
        unitId: 4,
        occupancyType: 'TENANT',
        endDate: null,
      };

      mockTransaction.unitAssignment.findFirst.mockImplementation(
        async (args) => {
          if (args.where.occupancyType === 'OWNER_OCCUPIER') {
            return null;
          }

          return tenantAssignment;
        },
      );

      const result = await service.transferOwnership(10, {
        residentId: 6,
        startDate: transferDate,
      });

      expect(result.residentId).toBe(6);

      expect(mockTransaction.unitAssignment.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            occupancyType: 'OWNER_OCCUPIER',
            residentId: 3,
          }),
        }),
      );

      expect(mockTransaction.unitAssignment.update).not.toHaveBeenCalled();
      expect(mockTransaction.unit.update).not.toHaveBeenCalled();
    });

    it('should end the outgoing owner occupancy and make the unit vacant when nobody else occupies it', async () => {
      const ownerOccupancy = {
        id: 30,
        residentId: 3,
        unitId: 4,
        occupancyType: 'OWNER_OCCUPIER',
        startDate: new Date('2026-01-01T00:00:00+03:00'),
        endDate: null,
      };

      mockTransaction.unitAssignment.findFirst
        .mockResolvedValueOnce(ownerOccupancy)
        .mockResolvedValueOnce(null);

      mockTransaction.unitAssignment.update.mockResolvedValue({
        ...ownerOccupancy,
        endDate: new Date(`${transferDate}T00:00:00+03:00`),
      });

      const result = await service.transferOwnership(10, {
        residentId: 6,
        startDate: transferDate,
      });

      expect(result.residentId).toBe(6);

      expect(mockTransaction.unitAssignment.update).toHaveBeenCalledWith({
        where: { id: 30 },
        data: {
          endDate: new Date(`${transferDate}T00:00:00+03:00`),
        },
      });

      expect(mockTransaction.unit.update).toHaveBeenCalledWith({
        where: { id: 4 },
        data: { status: 'VACANT' },
      });
    });

    it('should reject a transfer date before the outgoing owner occupancy began', async () => {
      const ownerOccupancy = {
        id: 30,
        residentId: 3,
        unitId: 4,
        occupancyType: 'OWNER_OCCUPIER',
        startDate: new Date('2026-06-01T00:00:00+03:00'),
        endDate: null,
      };

      mockTransaction.unitAssignment.findFirst.mockResolvedValue(
        ownerOccupancy,
      );

      await expect(
        service.transferOwnership(10, {
          residentId: 6,
          startDate: '2026-05-31',
        }),
      ).rejects.toThrow(BadRequestException);

      expect(mockTransaction.unitOwnership.create).not.toHaveBeenCalled();
    });
  });

  describe('endOwnership', () => {
    it('should reject an ownership record that does not exist', async () => {
      mockPrisma.unitOwnership.findUnique.mockResolvedValue(null);

      await expect(
        service.endOwnership(99),
      ).rejects.toThrow(NotFoundException);

      expect(mockPrisma.unitOwnership.update).not.toHaveBeenCalled();
    });

    it('should reject an ownership record that has already ended', async () => {
      mockPrisma.unitOwnership.findUnique.mockResolvedValue({
        ...ownership,
        endDate: new Date('2026-06-01'),
      });

      await expect(
        service.endOwnership(10),
      ).rejects.toThrow(ConflictException);

      expect(mockPrisma.unitOwnership.update).not.toHaveBeenCalled();
    });

    it('should end an active ownership record', async () => {
      mockPrisma.unitOwnership.findUnique.mockResolvedValue(ownership);

      mockPrisma.unitOwnership.update.mockImplementation(
        async (args) => ({
          ...ownership,
          endDate: args.data.endDate,
        }),
      );

      const beforeEnding = new Date();

      const result = await service.endOwnership(10);

      const afterEnding = new Date();

      expect(result.endDate).toBeInstanceOf(Date);

      if (!result.endDate) {
        throw new Error('Expected endDate to be set.');
      }

      expect(result.endDate.getTime()).toBeGreaterThanOrEqual(
        beforeEnding.getTime(),
      );

      expect(result.endDate.getTime()).toBeLessThanOrEqual(
        afterEnding.getTime(),
      );

      expect(mockPrisma.unitOwnership.update).toHaveBeenCalledWith({
        where: { id: 10 },
        data: {
          endDate: expect.any(Date),
        },
      });
    });
  });
});
