import { NotFoundException } from '@nestjs/common';

import { FacilitiesService } from './facilities.service';
import { PrismaService } from '../prisma/prisma.service';

describe('FacilitiesService', () => {
  let service: FacilitiesService;

  const mockPrisma = {
    estate: {
      findUnique: jest.fn(),
    },
    facility: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
    },
  };

  const estate = {
    id: 1,
    name: 'Mwangaza Court',
  };

  const facility = {
    id: 1,
    name: 'Communal Hall',
    description: 'Shared community event hall',
    requiresBooking: true,
    estateId: 1,
  };

  beforeEach(() => {
    jest.clearAllMocks();

    service = new FacilitiesService(
      mockPrisma as unknown as PrismaService,
    );
  });

  describe('create', () => {
    const createData = {
      name: 'Communal Hall',
      description: 'Shared community event hall',
      requiresBooking: true,
      estateId: 1,
    };

    it('should throw NotFoundException when the estate does not exist', async () => {
      mockPrisma.estate.findUnique.mockResolvedValue(null);

      await expect(
        service.create(createData),
      ).rejects.toThrow(NotFoundException);

      expect(mockPrisma.estate.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
      });

      expect(mockPrisma.facility.create).not.toHaveBeenCalled();
    });

    it('should create a facility when the estate exists', async () => {
      mockPrisma.estate.findUnique.mockResolvedValue(estate);

      const createdFacility = {
        ...facility,
        estate,
      };

      mockPrisma.facility.create.mockResolvedValue(createdFacility);

      const result = await service.create(createData);

      expect(result).toEqual(createdFacility);

      expect(mockPrisma.facility.create).toHaveBeenCalledWith({
        data: {
          name: 'Communal Hall',
          description: 'Shared community event hall',
          requiresBooking: true,
          estateId: 1,
        },
        include: {
          estate: true,
        },
      });
    });

    it('should default requiresBooking to false when not supplied', async () => {
      mockPrisma.estate.findUnique.mockResolvedValue(estate);

      mockPrisma.facility.create.mockResolvedValue({
        ...facility,
        requiresBooking: false,
        estate,
      });

      await service.create({
        name: 'Swimming Pool',
        description: 'Shared swimming pool',
        estateId: 1,
      } as any);

      expect(mockPrisma.facility.create).toHaveBeenCalledWith({
        data: {
          name: 'Swimming Pool',
          description: 'Shared swimming pool',
          requiresBooking: false,
          estateId: 1,
        },
        include: {
          estate: true,
        },
      });
    });
  });

  describe('findAll', () => {
    it('should retrieve all facilities with estate details and booking counts', async () => {
      mockPrisma.facility.findMany.mockResolvedValue([facility]);

      const result = await service.findAll();

      expect(result).toEqual([facility]);

      expect(mockPrisma.facility.findMany).toHaveBeenCalledWith({
        include: {
          estate: true,
          _count: {
            select: {
              bookings: true,
            },
          },
        },
        orderBy: {
          name: 'asc',
        },
      });
    });

    it('should return an empty array when no facilities exist', async () => {
      mockPrisma.facility.findMany.mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should retrieve a facility by ID with estate details and booking count', async () => {
      const facilityWithRelations = {
        ...facility,
        estate,
        _count: {
          bookings: 3,
        },
      };

      mockPrisma.facility.findUnique.mockResolvedValue(
        facilityWithRelations,
      );

      const result = await service.findOne(1);

      expect(result).toEqual(facilityWithRelations);

      expect(mockPrisma.facility.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
        include: {
          estate: true,
          _count: {
            select: {
              bookings: true,
            },
          },
        },
      });
    });

    it('should throw NotFoundException when the facility does not exist', async () => {
      mockPrisma.facility.findUnique.mockResolvedValue(null);

      await expect(
        service.findOne(99),
      ).rejects.toThrow(NotFoundException);
    });
  });
});