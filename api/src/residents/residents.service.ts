
import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateResidentDto } from './dto/create-resident.dto/create-resident.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class ResidentsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // Retrieve the logged-in resident's profile,
  // active ownerships and active unit assignments.
  async findMyProfile(userId: number) {
    const resident = await this.prisma.resident.findUnique({
      where: {
        userId,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true,
          },
        },
        unitOwnerships: {
          where: {
            endDate: null,
          },
          include: {
            unit: {
              include: {
                building: true,
              },
            },
          },
          orderBy: {
            startDate: 'desc',
          },
        },
        unitAssignments: {
          where: {
            endDate: null,
          },
          include: {
            unit: {
              include: {
                building: true,
              },
            },
          },
          orderBy: {
            startDate: 'desc',
          },
        },
      },
    });

    if (!resident) {
      throw new NotFoundException(
        'Resident profile was not found for this account.',
      );
    }

    return resident;
  }

  // Retrieve all residents with ownership and occupancy records.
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

  // Retrieve one resident by ID.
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

  // Register a resident, with or without a portal account.
  async create(data: CreateResidentDto) {
    const hasEmail = Boolean(data.email?.trim());
    const hasPassword = Boolean(data.password);

    if (hasEmail !== hasPassword) {
      throw new BadRequestException(
        'Provide both an email address and password to create a resident portal account, or leave both blank.',
      );
    }

    // Register a resident without creating a login account.
    if (!hasEmail && !hasPassword) {
      return this.prisma.resident.create({
        data: {
          fullName: data.fullName.trim(),
          phone: data.phone.trim(),
        },
      });
    }

    // Register a resident with a portal account.
    const email = data.email!.trim().toLowerCase();

    const existingUser = await this.prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (existingUser) {
      throw new ConflictException(
        'A user with this email address already exists.',
      );
    }

    const passwordHash = await bcrypt.hash(data.password!, 12);

    return this.prisma.user.create({
      data: {
        email,
        passwordHash,
        role: 'RESIDENT',
        resident: {
          create: {
            fullName: data.fullName.trim(),
            phone: data.phone.trim(),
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
