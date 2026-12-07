import {
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';

import { MaintenanceService } from './maintenance.service';
import { PrismaService } from '../prisma/prisma.service';

describe('MaintenanceService', () => {
  let service: MaintenanceService;

  const mockPrisma = {
    resident: {
      findUnique: jest.fn(),
    },
    unitAssignment: {
      findFirst: jest.fn(),
    },
    maintenanceRequest: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
    },
  };

  const resident = {
    id: 1,
    userId: 10,
  };

  const maintenanceData = {
    title: 'Leaking kitchen tap',
    description: 'The kitchen tap has been leaking continuously.',
    category: 'PLUMBING',
    unitId: 1,
  };

  beforeEach(() => {
    jest.clearAllMocks();

    service = new MaintenanceService(
      mockPrisma as unknown as PrismaService,
    );
  });

  describe('create', () => {
    it('should reject a user without a resident profile', async () => {
      mockPrisma.resident.findUnique.mockResolvedValue(null);

      await expect(
        service.create(10, maintenanceData as any),
      ).rejects.toThrow(NotFoundException);

      expect(
        mockPrisma.maintenanceRequest.create,
      ).not.toHaveBeenCalled();
    });

    it('should reject a resident who does not occupy the specified unit', async () => {
      mockPrisma.resident.findUnique.mockResolvedValue(resident);
      mockPrisma.unitAssignment.findFirst.mockResolvedValue(null);

      await expect(
        service.create(10, maintenanceData as any),
      ).rejects.toThrow(ForbiddenException);

      expect(
        mockPrisma.maintenanceRequest.create,
      ).not.toHaveBeenCalled();
    });

    it('should create a maintenance request for an occupied unit', async () => {
      mockPrisma.resident.findUnique.mockResolvedValue(resident);

      mockPrisma.unitAssignment.findFirst.mockResolvedValue({
        id: 1,
        residentId: 1,
        unitId: 1,
        endDate: null,
      });

      const createdRequest = {
        id: 1,
        ...maintenanceData,
        residentId: 1,
      };

      mockPrisma.maintenanceRequest.create.mockResolvedValue(
        createdRequest,
      );

      const result = await service.create(
        10,
        maintenanceData as any,
      );

      expect(result).toEqual(createdRequest);

      expect(
        mockPrisma.maintenanceRequest.create,
      ).toHaveBeenCalledWith({
        data: {
          title: maintenanceData.title,
          description: maintenanceData.description,
          category: maintenanceData.category,
          residentId: 1,
          unitId: 1,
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
  });

  describe('findAll', () => {
    it('should retrieve all maintenance requests', async () => {
      const requests = [
        { id: 1, title: 'Leaking kitchen tap' },
        { id: 2, title: 'Faulty electrical socket' },
      ];

      mockPrisma.maintenanceRequest.findMany.mockResolvedValue(
        requests,
      );

      const result = await service.findAll();

      expect(result).toEqual(requests);

      expect(
        mockPrisma.maintenanceRequest.findMany,
      ).toHaveBeenCalledWith({
        include: {
          resident: true,
          unit: {
            include: {
              building: true,
            },
          },
          workOrder: {
            include: {
              technician: {
                select: {
                  id: true,
                  email: true,
                  role: true,
                },
              },
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    });
  });

  describe('findOne', () => {
    it('should retrieve a maintenance request by ID', async () => {
      const request = {
        id: 1,
        title: 'Leaking kitchen tap',
      };

      mockPrisma.maintenanceRequest.findUnique.mockResolvedValue(
        request,
      );

      const result = await service.findOne(1);

      expect(result).toEqual(request);

      expect(
        mockPrisma.maintenanceRequest.findUnique,
      ).toHaveBeenCalledWith({
        where: {
          id: 1,
        },
        include: {
          resident: true,
          unit: {
            include: {
              building: true,
            },
          },
          workOrder: {
            include: {
              technician: {
                select: {
                  id: true,
                  email: true,
                  role: true,
                },
              },
            },
          },
        },
      });
    });

    it('should reject a maintenance request that does not exist', async () => {
      mockPrisma.maintenanceRequest.findUnique.mockResolvedValue(null);

      await expect(
        service.findOne(99),
      ).rejects.toThrow(NotFoundException);
    });
  });
});