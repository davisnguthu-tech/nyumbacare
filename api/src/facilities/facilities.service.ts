import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateFacilityDto } from './dto/create-facility.dto';

@Injectable()
export class FacilitiesService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // Create a shared facility
  async create(data: CreateFacilityDto) {
    const estate = await this.prisma.estate.findUnique({
      where: { id: data.estateId },
    });

    if (!estate) {
      throw new NotFoundException('Estate not found.');
    }

    return this.prisma.facility.create({
      data: {
        name: data.name,
        description: data.description,
        requiresBooking: data.requiresBooking ?? false,
        estateId: data.estateId,
      },
      include: {
        estate: true,
      },
    });
  }

  // List all facilities
  async findAll() {
    return this.prisma.facility.findMany({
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
  }

  // View one facility
  async findOne(id: number) {
    const facility = await this.prisma.facility.findUnique({
      where: { id },
      include: {
        estate: true,
        _count: {
          select: {
            bookings: true,
          },
        },
      },
    });

    if (!facility) {
      throw new NotFoundException('Facility not found.');
    }

    return facility;
  }
}
