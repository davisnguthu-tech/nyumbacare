import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateResidentDto } from './dto/create-resident.dto/create-resident.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class ResidentsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // Retrieve all residents with ownership and occupancy records
  async findAll() {
    return this.prisma.resident.findMany({
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true,
          },
        },
        unitOwnerships: {
          include: {
            unit: {
              include: {
                building: true,
              },
            },
          },
        },
        unitAssignments: {
          include: {
            unit: {
              include: {
                building: true,
              },
            },
          },
        },
      },
      orderBy: {
        fullName: 'asc',
      },
    });
  }

  // Retrieve one resident by ID
  async findOne(id: number) {
    const resident = await this.prisma.resident.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true,
          },
        },
        unitOwnerships: {
          include: {
            unit: {
              include: {
                building: true,
              },
            },
          },
        },
        unitAssignments: {
          include: {
            unit: {
              include: {
                building: true,
              },
            },
          },
        },
      },
    });

    if (!resident) {
      throw new NotFoundException(
        `Resident with ID ${id} was not found.`,
      );
    }

    return resident;
  }

  // Register a new resident
  async create(data: CreateResidentDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: {
        email: data.email.toLowerCase(),
      },
    });

    if (existingUser) {
      throw new ConflictException(
        'A user with this email address already exists.',
      );
    }

    const passwordHash = await bcrypt.hash(data.password, 12);

    return this.prisma.user.create({
      data: {
        email: data.email.toLowerCase(),
        passwordHash,
        role: 'RESIDENT',
        resident: {
          create: {
            fullName: data.fullName,
            phone: data.phone,
          },
        },
      },
      select: {
        id: true,
        email: true,
        role: true,
        resident: true,
        createdAt: true,
      },
    });
  }
}