
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import * as bcrypt from 'bcryptjs';

import { ResidentsService } from './residents.service';
import { PrismaService } from '../prisma/prisma.service';

describe('ResidentsService', () => {
  let service: ResidentsService;

  const mockPrisma = {
    resident: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  };

  const resident = {
    id: 1,
    fullName: 'Wanjiku Kamau',
    phone: '+254712345678',
    userId: 1,
  };

  beforeEach(() => {
    jest.clearAllMocks();

    service = new ResidentsService(
      mockPrisma as unknown as PrismaService,
    );
  });

  describe('findAll', () => {
    it('should retrieve all residents with user, ownership and occupancy details', async () => {
      mockPrisma.resident.findMany.mockResolvedValue([resident]);

      const result = await service.findAll();

      expect(result).toEqual([resident]);

      expect(mockPrisma.resident.findMany).toHaveBeenCalledWith({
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
    });
  });

  describe('findOne', () => {
    it('should retrieve a resident by ID with related records', async () => {
      const residentWithRelations = {
        ...resident,
        user: {
          id: 1,
          email: 'wanjiku.kamau@mwangazacourt.test',
          role: 'RESIDENT',
        },
        unitOwnerships: [],
        unitAssignments: [],
      };

      mockPrisma.resident.findUnique.mockResolvedValue(
        residentWithRelations,
      );

      const result = await service.findOne(1);

      expect(result).toEqual(residentWithRelations);

      expect(mockPrisma.resident.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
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
    });

    it('should throw NotFoundException when the resident does not exist', async () => {
      mockPrisma.resident.findUnique.mockResolvedValue(null);

      await expect(
        service.findOne(99),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    const createData = {
      fullName: 'John Mwangi',
      email: 'JOHN.MWANGI@EXAMPLE.COM',
      phone: '+254712345678',
      password: 'SecurePassword@2026',
    };

    it('should register a resident without creating a login account', async () => {
      const newResident = {
        id: 2,
        fullName: 'John Mwangi',
        phone: '+254712345678',
        userId: null,
      };

      mockPrisma.resident.create.mockResolvedValue(newResident);

      const result = await service.create({
        fullName: ' John Mwangi ',
        phone: ' +254712345678 ',
      });

      expect(result).toEqual(newResident);

      expect(mockPrisma.resident.create).toHaveBeenCalledWith({
        data: {
          fullName: 'John Mwangi',
          phone: '+254712345678',
        },
      });

      expect(mockPrisma.user.findUnique).not.toHaveBeenCalled();
      expect(mockPrisma.user.create).not.toHaveBeenCalled();
    });

    it('should reject registration when only an email is provided', async () => {
      await expect(
        service.create({
          fullName: 'John Mwangi',
          phone: '+254712345678',
          email: 'john@example.com',
        } as any),
      ).rejects.toThrow(BadRequestException);

      expect(mockPrisma.resident.create).not.toHaveBeenCalled();
      expect(mockPrisma.user.create).not.toHaveBeenCalled();
    });

    it('should reject registration when only a password is provided', async () => {
      await expect(
        service.create({
          fullName: 'John Mwangi',
          phone: '+254712345678',
          password: 'SecurePassword@2026',
        } as any),
      ).rejects.toThrow(BadRequestException);

      expect(mockPrisma.resident.create).not.toHaveBeenCalled();
      expect(mockPrisma.user.create).not.toHaveBeenCalled();
    });

    it('should reject registration when the email already exists', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        id: 1,
        email: 'john.mwangi@example.com',
      });

      await expect(
        service.create(createData as any),
      ).rejects.toThrow(ConflictException);

      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: {
          email: 'john.mwangi@example.com',
        },
      });

      expect(mockPrisma.user.create).not.toHaveBeenCalled();
    });

    it('should create a resident with a hashed password and RESIDENT role', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      mockPrisma.user.create.mockImplementation(
        async (args: any) => ({
          id: 2,
          email: args.data.email,
          role: args.data.role,
          resident: {
            id: 2,
            ...args.data.resident.create,
          },
          createdAt: new Date(),
        }),
      );

      const result = await service.create(createData as any);

      const accountResult = result as {
        email: string;
        role: string;
        resident: {
          fullName: string;
        } | null;
      };

      expect(accountResult.email).toBe('john.mwangi@example.com');
      expect(accountResult.role).toBe('RESIDENT');
      expect(accountResult.resident).toBeDefined();

      if (!accountResult.resident) {
        throw new Error('Expected the resident record to be created.');
      }

      expect(accountResult.resident.fullName).toBe('John Mwangi');

      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: {
          email: 'john.mwangi@example.com',
        },
      });

      expect(mockPrisma.user.create).toHaveBeenCalledTimes(1);

      const createArguments =
        mockPrisma.user.create.mock.calls[0][0];

      expect(createArguments.data).toMatchObject({
        email: 'john.mwangi@example.com',
        role: 'RESIDENT',
        resident: {
          create: {
            fullName: 'John Mwangi',
            phone: '+254712345678',
          },
        },
      });

      const passwordHash = createArguments.data.passwordHash;

      expect(passwordHash).not.toBe(createData.password);

      expect(
        await bcrypt.compare(createData.password, passwordHash),
      ).toBe(true);

      expect(createArguments.select).toEqual({
        id: true,
        email: true,
        role: true,
        resident: true,
        createdAt: true,
      });
    });
  });
});
