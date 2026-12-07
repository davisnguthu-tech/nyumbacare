import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class OwnershipsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // Retrieve all ownership records
  async findAll() {
    return this.prisma.unitOwnership.findMany({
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
  }

  // Retrieve ownership records for one unit
  async findByUnit(unitId: number) {
    const unit = await this.prisma.unit.findUnique({
      where: { id: unitId },
    });

    if (!unit) {
      throw new NotFoundException(
        `Residential unit with ID ${unitId} was not found.`,
      );
    }

    return this.prisma.unitOwnership.findMany({
      where: { unitId },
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
  }

  // Register a new unit ownership record
  async create(data: {
    residentId: number;
    unitId: number;
    startDate?: string;
  }) {
    const resident = await this.prisma.resident.findUnique({
      where: { id: data.residentId },
    });

    if (!resident) {
      throw new NotFoundException(
        `Resident with ID ${data.residentId} was not found.`,
      );
    }

    const unit = await this.prisma.unit.findUnique({
      where: { id: data.unitId },
    });

    if (!unit) {
      throw new NotFoundException(
        `Residential unit with ID ${data.unitId} was not found.`,
      );
    }

    const existingOwnership = await this.prisma.unitOwnership.findFirst({
      where: {
        unitId: data.unitId,
        endDate: null,
      },
    });

    if (existingOwnership) {
      throw new ConflictException(
        'This unit already has an active ownership record.',
      );
    }

    return this.prisma.unitOwnership.create({
      data: {
        residentId: data.residentId,
        unitId: data.unitId,
        startDate: data.startDate
          ? new Date(data.startDate)
          : new Date(),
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

  // End an existing ownership record
  async endOwnership(id: number) {
    const ownership = await this.prisma.unitOwnership.findUnique({
      where: { id },
    });

    if (!ownership) {
      throw new NotFoundException(
        `Ownership record with ID ${id} was not found.`,
      );
    }

    if (ownership.endDate) {
      throw new ConflictException(
        'This ownership record has already ended.',
      );
    }

    return this.prisma.unitOwnership.update({
      where: { id },
      data: {
        endDate: new Date(),
      },
    });
  }
}