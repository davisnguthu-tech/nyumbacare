import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BuildingsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // Get all buildings in the estate
  async findAll() {
    return this.prisma.building.findMany({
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
  }

  // Get one building by ID
  async findOne(id: number) {
    const building = await this.prisma.building.findUnique({
      where: { id },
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

    if (!building) {
      throw new NotFoundException(
        `Building with ID ${id} was not found.`,
      );
    }

    return building;
  }

  // Create a building
  async create(data: {
    name: string;
    code: string;
    floors: number;
    estateId: number;
  }) {
    const existingBuilding = await this.prisma.building.findUnique({
      where: { code: data.code },
    });

    if (existingBuilding) {
      throw new ConflictException(
        'A building with this code already exists.',
      );
    }

    return this.prisma.building.create({
      data,
    });
  }

  // Update a building
  async update(
    id: number,
    data: {
      name?: string;
      code?: string;
      floors?: number;
    },
  ) {
    const building = await this.prisma.building.findUnique({
      where: { id },
    });

    if (!building) {
      throw new NotFoundException(
        `Building with ID ${id} was not found.`,
      );
    }

    if (data.code && data.code !== building.code) {
      const existingBuilding = await this.prisma.building.findUnique({
        where: { code: data.code },
      });

      if (existingBuilding) {
        throw new ConflictException(
          'A building with this code already exists.',
        );
      }
    }

    return this.prisma.building.update({
      where: { id },
      data,
    });
  }

  // Delete a building
  async remove(id: number) {
    const building = await this.prisma.building.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            units: true,
          },
        },
      },
    });

    if (!building) {
      throw new NotFoundException(
        `Building with ID ${id} was not found.`,
      );
    }

    if (building._count.units > 0) {
      throw new ConflictException(
        'This building cannot be deleted because it contains residential units.',
      );
    }

    return this.prisma.building.delete({
      where: { id },
    });
  }
}
