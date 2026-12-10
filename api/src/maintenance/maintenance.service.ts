
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateMaintenanceRequestDto } from './dto/create-maintenance-request.dto';

@Injectable()
export class MaintenanceService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // Residents submit maintenance requests
  async create(
    userId: number,
    data: CreateMaintenanceRequestDto,
  ) {
    const resident = await this.prisma.resident.findUnique({
      where: {
        userId,
      },
    });

    if (!resident) {
      throw new NotFoundException(
        'Resident profile not found.',
      );
    }

    const activeAssignment =
      await this.prisma.unitAssignment.findFirst({
        where: {
          residentId: resident.id,
          unitId: data.unitId,
          endDate: null,
        },
      });

    if (!activeAssignment) {
      throw new ForbiddenException(
        'You can only submit maintenance requests for a unit you currently occupy.',
      );
    }

    return this.prisma.maintenanceRequest.create({
      data: {
        title: data.title,
        description: data.description,
        category: data.category,
        residentId: resident.id,
        unitId: data.unitId,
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
  }

  // Residents retrieve only their own maintenance requests
  async findMyRequests(userId: number) {
    const resident = await this.prisma.resident.findUnique({
      where: {
        userId,
      },
    });

    if (!resident) {
      throw new NotFoundException(
        'Resident profile not found.',
      );
    }

    return this.prisma.maintenanceRequest.findMany({
      where: {
        residentId: resident.id,
      },
      include: {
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
  }

  // Estate managers and technicians retrieve all maintenance requests
  async findAll() {
    return this.prisma.maintenanceRequest.findMany({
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
  }

  // Retrieve one maintenance request
  async findOne(id: number) {
    const request =
      await this.prisma.maintenanceRequest.findUnique({
        where: {
          id,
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

    if (!request) {
      throw new NotFoundException(
        'Maintenance request not found.',
      );
    }

    return request;
  }
}
