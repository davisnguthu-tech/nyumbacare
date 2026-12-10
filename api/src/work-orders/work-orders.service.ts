
import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { AssignWorkOrderDto } from './dto/assign-work-order.dto';
import { CompleteWorkOrderDto } from './dto/complete-work-order.dto';

@Injectable()
export class WorkOrdersService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // Assign a maintenance request to a technician
  async assign(data: AssignWorkOrderDto) {
    const maintenanceRequest =
      await this.prisma.maintenanceRequest.findUnique({
        where: { id: data.maintenanceRequestId },
        include: { workOrder: true },
      });

    if (!maintenanceRequest) {
      throw new NotFoundException(
        'Maintenance request not found.',
      );
    }

    if (maintenanceRequest.workOrder) {
      throw new ConflictException(
        'A technician has already been assigned to this request.',
      );
    }

    if (maintenanceRequest.status === 'COMPLETED') {
      throw new BadRequestException(
        'A completed request cannot be assigned.',
      );
    }

    const technician = await this.prisma.user.findUnique({
      where: { id: data.technicianId },
    });

    if (!technician || technician.role !== 'TECHNICIAN') {
      throw new BadRequestException(
        'The selected user is not a valid technician.',
      );
    }

    return this.prisma.$transaction(
      async (transaction) => {
        const workOrder = await transaction.workOrder.create({
          data: {
            maintenanceRequestId: data.maintenanceRequestId,
            technicianId: data.technicianId,
            notes: data.notes,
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

        await transaction.maintenanceRequest.update({
          where: { id: data.maintenanceRequestId },
          data: { status: 'ASSIGNED' },
        });

        return workOrder;
      },
      {
        maxWait: 10000,
        timeout: 20000,
      },
    );
  }

  // Managers and admins see all work orders.
  // Technicians see only work orders assigned to them.
  async findAll(userId: number, userRole: string) {
    return this.prisma.workOrder.findMany({
      where:
        userRole === 'TECHNICIAN'
          ? { technicianId: userId }
          : {},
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
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // Managers and admins can view all work orders.
  // Technicians can view only their own work orders.
  async findOne(id: number, userId: number, userRole: string) {
    const workOrder = await this.prisma.workOrder.findUnique({
      where: { id },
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

    if (!workOrder) {
      throw new NotFoundException('Work order not found.');
    }

    if (
      userRole === 'TECHNICIAN' &&
      workOrder.technicianId !== userId
    ) {
      throw new ForbiddenException(
        'You can only view work orders assigned to you.',
      );
    }

    return workOrder;
  }

  // Start an assigned work order
  async start(id: number, userId: number) {
    const workOrder = await this.prisma.workOrder.findUnique({
      where: { id },
      include: { maintenanceRequest: true },
    });

    if (!workOrder) {
      throw new NotFoundException('Work order not found.');
    }

    if (workOrder.technicianId !== userId) {
      throw new ForbiddenException(
        'You can only start work orders assigned to you.',
      );
    }

    if (workOrder.maintenanceRequest.status !== 'ASSIGNED') {
      throw new BadRequestException(
        'Only assigned work orders can be started.',
      );
    }

    return this.prisma.$transaction(
      async (transaction) => {
        await transaction.maintenanceRequest.update({
          where: {
            id: workOrder.maintenanceRequestId,
          },
          data: {
            status: 'IN_PROGRESS',
          },
        });

        return transaction.workOrder.findUnique({
          where: { id },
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
      },
      {
        maxWait: 10000,
        timeout: 20000,
      },
    );
  }

  // Complete a work order
  async complete(
    id: number,
    userId: number,
    data: CompleteWorkOrderDto,
  ) {
    const workOrder = await this.prisma.workOrder.findUnique({
      where: { id },
      include: { maintenanceRequest: true },
    });

    if (!workOrder) {
      throw new NotFoundException('Work order not found.');
    }

    if (workOrder.technicianId !== userId) {
      throw new ForbiddenException(
        'You can only complete work orders assigned to you.',
      );
    }

    if (workOrder.maintenanceRequest.status !== 'IN_PROGRESS') {
      throw new BadRequestException(
        'Only work orders in progress can be completed.',
      );
    }

    return this.prisma.$transaction(
      async (transaction) => {
        const updatedWorkOrder = await transaction.workOrder.update({
          where: { id },
          data: {
            completedAt: new Date(),
            notes: data.notes ?? workOrder.notes,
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

        await transaction.maintenanceRequest.update({
          where: {
            id: workOrder.maintenanceRequestId,
          },
          data: {
            status: 'COMPLETED',
          },
        });

        return updatedWorkOrder;
      },
      {
        maxWait: 10000,
        timeout: 20000,
      },
    );
  }
}
