import {
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { UnitsService } from './units.service';
import { PrismaService } from '../prisma/prisma.service';

describe('UnitsService', () => {
  let service: UnitsService;

  const mockPrisma = {
    unit: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  const unit = {
    id: 1,
    unitNumber: 'A-001',
    floorNumber: 1,
    unitType: 'ONE_BEDROOM',
    status: 'OCCUPIED',
    monthlyServiceCharge: '2500',
    buildingId: 1,
  };

  beforeEach(() => {
    jest.clearAllMocks();

    service = new UnitsService(
      mockPrisma as unknown as PrismaService,
    );
  });

  describe('findAll', () => {
    it('should retrieve all units with optional filters and building details', async () => {
      mockPrisma.unit.findMany.mockResolvedValue([unit]);

      const filters = {
        buildingId: 1,
        unitType: 'ONE_BEDROOM',
        status: 'OCCUPIED',
      };

      const result = await service.findAll(filters);

      expect(result).toEqual([unit]);

      expect(mockPrisma.unit.findMany).toHaveBeenCalledWith({
        where: {
          buildingId: 1,
          unitType: 'ONE_BEDROOM',
          status: 'OCCUPIED',
        },
        include: {
          building: {
            include: {
              estate: true,
            },
          },
        },
        orderBy: {
          unitNumber: 'asc',
        },
      });
    });

    it('should retrieve units when no filters are supplied', async () => {
      mockPrisma.unit.findMany.mockResolvedValue([unit]);

      await service.findAll({});

      expect(mockPrisma.unit.findMany).toHaveBeenCalledWith({
        where: {
          buildingId: undefined,
          unitType: undefined,
          status: undefined,
        },
        include: {
          building: {
            include: {
              estate: true,
            },
          },
        },
        orderBy: {
          unitNumber: 'asc',
        },
      });
    });
  });

  describe('findOne', () => {
    it('should retrieve a unit with its building, ownership and assignment records', async () => {
      const unitWithRelations = {
        ...unit,
        building: {
          id: 1,
          name: 'Block A Kifaru',
          estate: {
            id: 1,
            name: 'Mwangaza Court',
          },
        },
        ownerships: [],
        assignments: [],
      };

      mockPrisma.unit.findUnique.mockResolvedValue(
        unitWithRelations,
      );

      const result = await service.findOne(1);

      expect(result).toEqual(unitWithRelations);

      expect(mockPrisma.unit.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
        include: {
          building: {
            include: {
              estate: true,
            },
          },
          ownerships: {
            include: {
              resident: true,
            },
          },
          assignments: {
            include: {
              resident: true,
            },
          },
        },
      });
    });

    it('should throw NotFoundException when the unit does not exist', async () => {
      mockPrisma.unit.findUnique.mockResolvedValue(null);

      await expect(
        service.findOne(99),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    const createData = {
      unitNumber: 'A-005',
      floorNumber: 2,
      unitType: 'TWO_BEDROOM' as any,
      monthlyServiceCharge: 3000,
      buildingId: 1,
    };

    it('should reject a duplicate unit number within the same building', async () => {
      mockPrisma.unit.findFirst.mockResolvedValue(unit);

      await expect(
        service.create(createData),
      ).rejects.toThrow(ConflictException);

      expect(mockPrisma.unit.create).not.toHaveBeenCalled();
    });

    it('should create a unit when its number is unique within the building', async () => {
      mockPrisma.unit.findFirst.mockResolvedValue(null);
      mockPrisma.unit.create.mockResolvedValue({
        id: 5,
        ...createData,
        status: 'VACANT',
      });

      const result = await service.create(createData);

      expect(result).toEqual({
        id: 5,
        ...createData,
        status: 'VACANT',
      });

      expect(mockPrisma.unit.findFirst).toHaveBeenCalledWith({
        where: {
          buildingId: 1,
          unitNumber: 'A-005',
        },
      });

      expect(mockPrisma.unit.create).toHaveBeenCalledWith({
        data: createData,
      });
    });
  });

  describe('update', () => {
    it('should throw NotFoundException when the unit does not exist', async () => {
      mockPrisma.unit.findUnique.mockResolvedValue(null);

      await expect(
        service.update(99, { floorNumber: 3 }),
      ).rejects.toThrow(NotFoundException);

      expect(mockPrisma.unit.update).not.toHaveBeenCalled();
    });

    it('should update a unit when its unit number is unchanged', async () => {
      mockPrisma.unit.findUnique.mockResolvedValue(unit);
      mockPrisma.unit.update.mockResolvedValue({
        ...unit,
        floorNumber: 2,
      });

      const result = await service.update(1, {
        floorNumber: 2,
      });

      expect(result.floorNumber).toBe(2);

      expect(mockPrisma.unit.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { floorNumber: 2 },
      });

      expect(mockPrisma.unit.findFirst).not.toHaveBeenCalled();
    });

    it('should reject an update using a unit number already in the same building', async () => {
      mockPrisma.unit.findUnique.mockResolvedValue(unit);
      mockPrisma.unit.findFirst.mockResolvedValue({
        id: 2,
        unitNumber: 'A-002',
        buildingId: 1,
      });

      await expect(
        service.update(1, { unitNumber: 'A-002' }),
      ).rejects.toThrow(ConflictException);

      expect(mockPrisma.unit.update).not.toHaveBeenCalled();
    });

    it('should update a unit when the new number is unique', async () => {
      mockPrisma.unit.findUnique.mockResolvedValue(unit);
      mockPrisma.unit.findFirst.mockResolvedValue(null);
      mockPrisma.unit.update.mockResolvedValue({
        ...unit,
        unitNumber: 'A-005',
      });

      const result = await service.update(1, {
        unitNumber: 'A-005',
      });

      expect(result.unitNumber).toBe('A-005');

      expect(mockPrisma.unit.findFirst).toHaveBeenCalledWith({
        where: {
          buildingId: 1,
          unitNumber: 'A-005',
        },
      });

      expect(mockPrisma.unit.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { unitNumber: 'A-005' },
      });
    });
  });

  describe('remove', () => {
    it('should throw NotFoundException when the unit does not exist', async () => {
      mockPrisma.unit.findUnique.mockResolvedValue(null);

      await expect(
        service.remove(99),
      ).rejects.toThrow(NotFoundException);

      expect(mockPrisma.unit.delete).not.toHaveBeenCalled();
    });

    it('should reject deletion when the unit has ownership records', async () => {
      mockPrisma.unit.findUnique.mockResolvedValue({
        ...unit,
        _count: {
          ownerships: 1,
          assignments: 0,
          maintenanceRequests: 0,
        },
      });

      await expect(
        service.remove(1),
      ).rejects.toThrow(ConflictException);

      expect(mockPrisma.unit.delete).not.toHaveBeenCalled();
    });

    it('should reject deletion when the unit has occupancy records', async () => {
      mockPrisma.unit.findUnique.mockResolvedValue({
        ...unit,
        _count: {
          ownerships: 0,
          assignments: 1,
          maintenanceRequests: 0,
        },
      });

      await expect(
        service.remove(1),
      ).rejects.toThrow(ConflictException);

      expect(mockPrisma.unit.delete).not.toHaveBeenCalled();
    });

    it('should reject deletion when the unit has maintenance records', async () => {
      mockPrisma.unit.findUnique.mockResolvedValue({
        ...unit,
        _count: {
          ownerships: 0,
          assignments: 0,
          maintenanceRequests: 1,
        },
      });

      await expect(
        service.remove(1),
      ).rejects.toThrow(ConflictException);

      expect(mockPrisma.unit.delete).not.toHaveBeenCalled();
    });

    it('should delete a unit when it has no related records', async () => {
      mockPrisma.unit.findUnique.mockResolvedValue({
        ...unit,
        _count: {
          ownerships: 0,
          assignments: 0,
          maintenanceRequests: 0,
        },
      });

      mockPrisma.unit.delete.mockResolvedValue(unit);

      const result = await service.remove(1);

      expect(result).toEqual(unit);

      expect(mockPrisma.unit.delete).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });
  });
});