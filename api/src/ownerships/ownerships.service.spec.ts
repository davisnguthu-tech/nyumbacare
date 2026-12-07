import {
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { OwnershipsService } from './ownerships.service';
import { PrismaService } from '../prisma/prisma.service';

describe('OwnershipsService', () => {
  let service: OwnershipsService;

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
  };

  const resident = {
    id: 3,
    userId: 7,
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
    startDate: new Date('2026-01-01'),
    endDate: null,
  };

  beforeEach(() => {
    jest.clearAllMocks();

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

    it('should create an ownership record with a supplied start date', async () => {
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
          startDate: new Date('2026-01-01'),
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