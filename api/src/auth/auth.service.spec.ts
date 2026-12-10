
import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';

import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AuthService', () => {
  let authService: AuthService;

  const mockPrisma = {
    user: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
    },
  };

  const mockJwtService = {
    signAsync: jest.fn(),
  };

  const mockUser = {
    id: 1,
    email: 'wanjiku.kamau@mwangazacourt.test',
    passwordHash: '',
    role: 'RESIDENT',
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    mockUser.passwordHash = await bcrypt.hash('correct-password', 10);

    authService = new AuthService(
      mockPrisma as unknown as PrismaService,
      mockJwtService as unknown as JwtService,
    );
  });

  describe('login', () => {
    it('should successfully log in with valid credentials', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      mockJwtService.signAsync.mockResolvedValue('test-access-token');

      const result = await authService.login(
        'wanjiku.kamau@mwangazacourt.test',
        'correct-password',
      );

      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: {
          email: 'wanjiku.kamau@mwangazacourt.test',
        },
      });

      expect(mockJwtService.signAsync).toHaveBeenCalledWith({
        sub: 1,
        email: 'wanjiku.kamau@mwangazacourt.test',
        role: 'RESIDENT',
      });

      expect(result).toEqual({
        accessToken: 'test-access-token',
        user: {
          id: 1,
          email: 'wanjiku.kamau@mwangazacourt.test',
          role: 'RESIDENT',
        },
      });

      expect(result.user).not.toHaveProperty('passwordHash');
    });

    it('should reject an email address that does not exist', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(
        authService.login(
          'unknown@mwangazacourt.test',
          'any-password',
        ),
      ).rejects.toThrow(
        new UnauthorizedException('Invalid email or password'),
      );

      expect(mockJwtService.signAsync).not.toHaveBeenCalled();
    });

    it('should reject an incorrect password', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(mockUser);

      await expect(
        authService.login(
          'wanjiku.kamau@mwangazacourt.test',
          'wrong-password',
        ),
      ).rejects.toThrow(
        new UnauthorizedException('Invalid email or password'),
      );

      expect(mockJwtService.signAsync).not.toHaveBeenCalled();
    });
  });

  describe('findTechnicians', () => {
    it('should return only technician account details', async () => {
      const technicians = [
        {
          id: 8,
          email: 'technician@mwangazacourt.test',
          role: 'TECHNICIAN',
        },
      ];

      mockPrisma.user.findMany.mockResolvedValue(technicians);

      const result = await authService.findTechnicians();

      expect(mockPrisma.user.findMany).toHaveBeenCalledWith({
        where: {
          role: 'TECHNICIAN',
        },
        select: {
          id: true,
          email: true,
          role: true,
        },
        orderBy: {
          email: 'asc',
        },
      });

      expect(result).toEqual(technicians);
      expect(result[0]).not.toHaveProperty('passwordHash');
    });

    it('should return an empty list when no technicians exist', async () => {
      mockPrisma.user.findMany.mockResolvedValue([]);

      await expect(
        authService.findTechnicians(),
      ).resolves.toEqual([]);
    });
  });
});
