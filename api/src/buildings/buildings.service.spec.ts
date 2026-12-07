import {
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { BuildingsService } from './buildings.service';
import { PrismaService } from '../prisma/prisma.service';

describe('BuildingsService', () => {
  let service: BuildingsService;

  const mockPrisma = {
    building: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  const building = {
    id: 1,
    name: 'Block A Kifaru',
    code: 'A',
    floors: 5,
    estateId: 1,
  };

  beforeEach(() => {
    jest.clearAllMocks();

    service = new BuildingsService(
      mockPrisma as unknown as PrismaService,
    );
  });

  describe('findAll', () => {
    it('should retrieve all buildings with estate and unit counts', async () => {
      mockPrisma.building.findMany.mockResolvedValue([building]);

      const result = await service.findAll();

      expect(result).toEqual([building]);

      expect(mockPrisma.building.findMany).toHaveBeenCalledWith({
        include: {
          estate: true,
          _count: {
            select: {
              units: true,
            },
          },
        },
        orderBy: {
          name: 'asc',
        },
      });
    });
  });

  describe('findOne', () => {
    it('should retrieve a building by ID with its units and estate', async () => {
      const buildingWithUnits = {
        ...building,
        estate: { id: 1, name: 'Mwangaza Court' },
        units: [],
        _count: { units: 0 },
      };

      mockPrisma.building.findUnique.mockResolvedValue(
        buildingWithUnits,
      );

      const result = await service.findOne(1);

      expect(result).toEqual(buildingWithUnits);

      expect(mockPrisma.building.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
        include: {
          estate: true,
          units: true,
          _count: {
            select: {
              units: true,
            },
          },
        },
      });
    });

    it('should throw NotFoundException when the building does not exist', async () => {
      mockPrisma.building.findUnique.mockResolvedValue(null);

      await expect(
        service.findOne(99),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    const createData = {
      name: 'Block D Chui',
      code: 'D',
      floors: 5,
      estateId: 1,
    };

    it('should reject a duplicate building code', async () => {
      mockPrisma.building.findUnique.mockResolvedValue(building);

      await expect(
        service.create(createData),
      ).rejects.toThrow(ConflictException);

      expect(mockPrisma.building.create).not.toHaveBeenCalled();
    });

    it('should create a building when its code is unique', async () => {
      mockPrisma.building.findUnique.mockResolvedValue(null);
      mockPrisma.building.create.mockResolvedValue({
        id: 4,
        ...createData,
      });

      const result = await service.create(createData);

      expect(result).toEqual({
        id: 4,
        ...createData,
      });

      expect(mockPrisma.building.findUnique).toHaveBeenCalledWith({
        where: { code: 'D' },
      });

      expect(mockPrisma.building.create).toHaveBeenCalledWith({
        data: createData,
      });
    });
  });

  describe('update', () => {
    it('should throw NotFoundException when the building does not exist', async () => {
      mockPrisma.building.findUnique.mockResolvedValue(null);

      await expect(
        service.update(99, { name: 'Updated Block' }),
      ).rejects.toThrow(NotFoundException);

      expect(mockPrisma.building.update).not.toHaveBeenCalled();
    });

    it('should update a building when its code is unchanged', async () => {
      mockPrisma.building.findUnique.mockResolvedValue(building);
      mockPrisma.building.update.mockResolvedValue({
        ...building,
        name: 'Updated Block A',
      });

      const result = await service.update(1, {
        name: 'Updated Block A',
      });

      expect(result.name).toBe('Updated Block A');

      expect(mockPrisma.building.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { name: 'Updated Block A' },
      });
    });

    it('should reject an update using another building code', async () => {
      mockPrisma.building.findUnique
        .mockResolvedValueOnce(building)
        .mockResolvedValueOnce({
          id: 2,
          code: 'B',
        });

      await expect(
        service.update(1, { code: 'B' }),
      ).rejects.toThrow(ConflictException);

      expect(mockPrisma.building.update).not.toHaveBeenCalled();
    });

    it('should update a building when the new code is unique', async () => {
      mockPrisma.building.findUnique
        .mockResolvedValueOnce(building)
        .mockResolvedValueOnce(null);

      mockPrisma.building.update.mockResolvedValue({
        ...building,
        code: 'D',
      });

      const result = await service.update(1, {
        code: 'D',
      });

      expect(result.code).toBe('D');

      expect(mockPrisma.building.findUnique).toHaveBeenNthCalledWith(
        2,
        { where: { code: 'D' } },
      );

      expect(mockPrisma.building.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { code: 'D' },
      });
    });
  });

  describe('remove', () => {
    it('should throw NotFoundException when the building does not exist', async () => {
      mockPrisma.building.findUnique.mockResolvedValue(null);

      await expect(
        service.remove(99),
      ).rejects.toThrow(NotFoundException);

      expect(mockPrisma.building.delete).not.toHaveBeenCalled();
    });

    it('should reject deletion when the building contains residential units', async () => {
      mockPrisma.building.findUnique.mockResolvedValue({
        ...building,
        _count: { units: 4 },
      });

      await expect(
        service.remove(1),
      ).rejects.toThrow(ConflictException);

      expect(mockPrisma.building.delete).not.toHaveBeenCalled();
    });

    it('should delete a building that has no residential units', async () => {
      mockPrisma.building.findUnique.mockResolvedValue({
        ...building,
        _count: { units: 0 },
      });

      mockPrisma.building.delete.mockResolvedValue(building);

      const result = await service.remove(1);

      expect(result).toEqual(building);

      expect(mockPrisma.building.delete).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });
  });
});