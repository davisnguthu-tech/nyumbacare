import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UnitsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // Get all residential units with optional filters
  async findAll(filters: {
    buildingId?: number;
    unitType?: string;
    status?: string;
  }) {
    return this.prisma.unit.findMany({
      where: {
        buildingId: filters.buildingId,
        unitType: filters.unitType as any,
        status: filters.status as any,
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
  }

  // Get one residential unit by ID
  async findOne(id: number) {
    const unit = await this.prisma.unit.findUnique({
      where: { id },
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

    if (!unit) {
      throw new NotFoundException(
        `Residential unit with ID ${id} was not found.`,
      );
    }

    return unit;
  }

  // Create a residential unit
  async create(data: {
    unitNumber: string;
    floorNumber: number;
    unitType: any;
    monthlyServiceCharge: number;
    buildingId: number;
  }) {
    const existingUnit = await this.prisma.unit.findFirst({
      where: {
        buildingId: data.buildingId,
        unitNumber: data.unitNumber,
      },
    });

    if (existingUnit) {
      throw new ConflictException(
        'A residential unit with this number already exists in this building.',
      );
    }

    return this.prisma.unit.create({
      data,
    });
  }

  // Update a residential unit
  async update(
    id: number,
    data: {
      unitNumber?: string;
      floorNumber?: number;
      unitType?: any;
      status?: any;
      monthlyServiceCharge?: number;
    },
  ) {
    const unit = await this.prisma.unit.findUnique({
      where: { id },
    });

    if (!unit) {
      throw new NotFoundException(
        `Residential unit with ID ${id} was not found.`,
      );
    }

    if (data.unitNumber && data.unitNumber !== unit.unitNumber) {
      const existingUnit = await this.prisma.unit.findFirst({
        where: {
          buildingId: unit.buildingId,
          unitNumber: data.unitNumber,
        },
      });

      if (existingUnit) {
        throw new ConflictException(
          'A residential unit with this number already exists in this building.',
        );
      }
    }

    return this.prisma.unit.update({
      where: { id },
      data,
    });
  }

  // Delete a residential unit
  async remove(id: number) {
    const unit = await this.prisma.unit.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            ownerships: true,
            assignments: true,
            maintenanceRequests: true,
          },
        },
      },
    });

    if (!unit) {
      throw new NotFoundException(
        `Residential unit with ID ${id} was not found.`,
      );
    }

    const hasRelatedRecords =
      unit._count.ownerships > 0 ||
      unit._count.assignments > 0 ||
      unit._count.maintenanceRequests > 0;

    if (hasRelatedRecords) {
      throw new ConflictException(
        'This unit cannot be deleted because it has related ownership, occupancy, or maintenance records.',
      );
    }

    return this.prisma.unit.delete({
      where: { id },
    });
  }
}