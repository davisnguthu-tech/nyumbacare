
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';

import { WorkOrdersService } from './work-orders.service';
import { PrismaService } from '../prisma/prisma.service';

describe('WorkOrdersService', () => {
  let service: WorkOrdersService;

  const mockTransaction = {
    workOrder: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    maintenanceRequest: {
      update: jest.fn(),
    },
  };

  const mockPrisma = {
    maintenanceRequest: {
      findUnique: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
    },
    workOrder: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  const maintenanceRequest = {
    id: 1,
    status: 'REVIEWED',
    workOrder: null,
  };

  const technician = {
    id: 5,
    email: 'technician@mwangazacourt.test',
    role: 'TECHNICIAN',
  };

  const workOrder = {
    id: 10,
    maintenanceRequestId: 1,
    technicianId: 5,
    notes: 'Initial inspection required',
    maintenanceRequest: {
      id: 1,
      status: 'ASSIGNED',
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();

    mockPrisma.$transaction.mockImplementation(
      async (
        callback: (transaction: typeof mockTransaction) => Promise<unknown>,
      ) => callback(mockTransaction),
    );

    service = new WorkOrdersService(
      mockPrisma as unknown as PrismaService,
    );
  });

  describe('assign', () => {
    const assignData = {
      maintenanceRequestId: 1,
      technicianId: 5,
      notes: 'Initial inspection required',
    };

    it('should reject a maintenance request that does not exist', async () => {
      mockPrisma.maintenanceRequest.findUnique.mockResolvedValue(null);

      await expect(
        service.assign(assignData as any),
      ).rejects.toThrow(NotFoundException);
    });

    it('should reject a request that already has a work order', async () => {
      mockPrisma.maintenanceRequest.findUnique.mockResolvedValue({
        ...maintenanceRequest,
        workOrder: { id: 2 },
      });

      await expect(
        service.assign(assignData as any),
      ).rejects.toThrow(ConflictException);
    });

    it('should reject assigning a completed maintenance request', async () => {
      mockPrisma.maintenanceRequest.findUnique.mockResolvedValue({
        ...maintenanceRequest,
        status: 'COMPLETED',
      });

      await expect(
        service.assign(assignData as any),
      ).rejects.toThrow(BadRequestException);
    });

    it('should reject a user who is not a technician', async () => {
      mockPrisma.maintenanceRequest.findUnique.mockResolvedValue(
        maintenanceRequest,
      );

      mockPrisma.user.findUnique.mockResolvedValue({
        id: 5,
        role: 'RESIDENT',
      });

      await expect(
        service.assign(assignData as any),
      ).rejects.toThrow(BadRequestException);
    });

    it('should create a work order and mark the request as assigned', async () => {
      mockPrisma.maintenanceRequest.findUnique.mockResolvedValue(
        maintenanceRequest,
      );

      mockPrisma.user.findUnique.mockResolvedValue(technician);
      mockTransaction.workOrder.create.mockResolvedValue(workOrder);

      const result = await service.assign(assignData as any);

      expect(result).toEqual(workOrder);

      expect(mockTransaction.workOrder.create).toHaveBeenCalledWith({
        data: {
          maintenanceRequestId: 1,
          technicianId: 5,
          notes: 'Initial inspection required',
        },
        include: {
          technician: {
            select: {
              id: true,
              email: true,
              role: true,
            },
          },
          maintenanceRequest: true,
        },
      });

      expect(
        mockTransaction.maintenanceRequest.update,
      ).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { status: 'ASSIGNED' },
      });
    });
  });

  describe('findAll', () => {
    it('should retrieve only the authenticated technician work orders', async () => {
      const workOrders = [workOrder];

      mockPrisma.workOrder.findMany.mockResolvedValue(workOrders);

      const result = await service.findAll(5, 'TECHNICIAN');

      expect(result).toEqual(workOrders);

      expect(mockPrisma.workOrder.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { technicianId: 5 },
        }),
      );
    });

    it('should allow estate managers to retrieve all work orders', async () => {
      const workOrders = [workOrder];

      mockPrisma.workOrder.findMany.mockResolvedValue(workOrders);

      const result = await service.findAll(1, 'ESTATE_MANAGER');

      expect(result).toEqual(workOrders);

      expect(mockPrisma.workOrder.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {},
        }),
      );
    });

    it('should allow admins to retrieve all work orders', async () => {
      const workOrders = [workOrder];

      mockPrisma.workOrder.findMany.mockResolvedValue(workOrders);

      const result = await service.findAll(2, 'ADMIN');

      expect(result).toEqual(workOrders);

      expect(mockPrisma.workOrder.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {},
        }),
      );
    });
  });

  describe('findOne', () => {
    it('should retrieve a work order assigned to the authenticated technician', async () => {
      mockPrisma.workOrder.findUnique.mockResolvedValue(workOrder);

      const result = await service.findOne(10, 5, 'TECHNICIAN');

      expect(result).toEqual(workOrder);

      expect(mockPrisma.workOrder.findUnique).toHaveBeenCalledWith({
        where: { id: 10 },
        include: {
          technician: {
            select: {
              id: true,
              email: true,
              role: true,
            },
          },
          maintenanceRequest: {
            include: {
              resident: true,
              unit: {
                include: {
                  building: true,
                },
              },
            },
          },
        },
      });
    });

    it('should reject a technician viewing another technician work order', async () => {
      mockPrisma.workOrder.findUnique.mockResolvedValue(workOrder);

      await expect(
        service.findOne(10, 99, 'TECHNICIAN'),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should allow a manager to retrieve another technician work order', async () => {
      mockPrisma.workOrder.findUnique.mockResolvedValue(workOrder);

      const result = await service.findOne(10, 1, 'ESTATE_MANAGER');

      expect(result).toEqual(workOrder);
    });

    it('should reject a work order that does not exist', async () => {
      mockPrisma.workOrder.findUnique.mockResolvedValue(null);

      await expect(
        service.findOne(99, 5, 'TECHNICIAN'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('start', () => {
    it('should reject a work order that does not exist', async () => {
      mockPrisma.workOrder.findUnique.mockResolvedValue(null);

      await expect(
        service.start(99, 5),
      ).rejects.toThrow(NotFoundException);
    });

    it('should reject a technician who is not assigned to the work order', async () => {
      mockPrisma.workOrder.findUnique.mockResolvedValue(workOrder);

      await expect(
        service.start(10, 99),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should reject starting a work order that is not assigned', async () => {
      mockPrisma.workOrder.findUnique.mockResolvedValue({
        ...workOrder,
        maintenanceRequest: {
          id: 1,
          status: 'REVIEWED',
        },
      });

      await expect(
        service.start(10, 5),
      ).rejects.toThrow(BadRequestException);
    });

    it('should start an assigned work order and update the request status', async () => {
      mockPrisma.workOrder.findUnique.mockResolvedValue(workOrder);

      mockTransaction.workOrder.findUnique.mockResolvedValue({
        ...workOrder,
        maintenanceRequest: {
          id: 1,
          status: 'IN_PROGRESS',
        },
      });

      const result = await service.start(10, 5);

      expect(result).toEqual({
        ...workOrder,
        maintenanceRequest: {
          id: 1,
          status: 'IN_PROGRESS',
        },
      });

      expect(
        mockTransaction.maintenanceRequest.update,
      ).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { status: 'IN_PROGRESS' },
      });
    });
  });

  describe('complete', () => {
    it('should reject a work order that does not exist', async () => {
      mockPrisma.workOrder.findUnique.mockResolvedValue(null);

      await expect(
        service.complete(99, 5, { notes: 'Completed' } as any),
      ).rejects.toThrow(NotFoundException);
    });

    it('should reject a technician who is not assigned to the work order', async () => {
      mockPrisma.workOrder.findUnique.mockResolvedValue(workOrder);

      await expect(
        service.complete(10, 99, { notes: 'Completed' } as any),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should reject completion when the request is not in progress', async () => {
      mockPrisma.workOrder.findUnique.mockResolvedValue({
        ...workOrder,
        maintenanceRequest: {
          id: 1,
          status: 'ASSIGNED',
        },
      });

      await expect(
        service.complete(10, 5, { notes: 'Completed' } as any),
      ).rejects.toThrow(BadRequestException);
    });

    it('should complete the work order and update the maintenance request', async () => {
      mockPrisma.workOrder.findUnique.mockResolvedValue({
        ...workOrder,
        maintenanceRequest: {
          id: 1,
          status: 'IN_PROGRESS',
        },
      });

      const completedWorkOrder = {
        ...workOrder,
        notes: 'Repair completed successfully',
        completedAt: new Date(),
      };

      mockTransaction.workOrder.update.mockResolvedValue(
        completedWorkOrder,
      );

      const result = await service.complete(10, 5, {
        notes: 'Repair completed successfully',
      } as any);

      expect(result).toEqual(completedWorkOrder);

      expect(mockTransaction.workOrder.update).toHaveBeenCalledWith({
        where: { id: 10 },
        data: {
          completedAt: expect.any(Date),
          notes: 'Repair completed successfully',
        },
        include: {
          technician: {
            select: {
              id: true,
              email: true,
              role: true,
            },
          },
          maintenanceRequest: true,
        },
      });

      expect(
        mockTransaction.maintenanceRequest.update,
      ).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { status: 'COMPLETED' },
      });
    });
  });
});
