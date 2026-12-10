
import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;

  const mockAuthService = {
    login: jest.fn(),
    findTechnicians: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('login', () => {
    it('should call AuthService.login with email and password', async () => {
      const result = {
        accessToken: 'test-token',
        user: {
          id: 1,
          email: 'resident@example.com',
          role: 'RESIDENT',
        },
      };

      mockAuthService.login.mockResolvedValue(result);

      await expect(
        controller.login('resident@example.com', 'password123'),
      ).resolves.toEqual(result);

      expect(mockAuthService.login).toHaveBeenCalledWith(
        'resident@example.com',
        'password123',
      );
    });
  });

  describe('getProfile', () => {
    it('should return the authenticated user profile', () => {
      const user = {
        id: 1,
        email: 'resident@example.com',
        role: 'RESIDENT',
      };

      expect(controller.getProfile({ user })).toEqual(user);
    });
  });

  describe('findTechnicians', () => {
    it('should return technicians from AuthService', async () => {
      const technicians = [
        {
          id: 8,
          email: 'technician@mwangazacourt.test',
          role: 'TECHNICIAN',
        },
      ];

      mockAuthService.findTechnicians.mockResolvedValue(technicians);

      await expect(
        controller.findTechnicians(),
      ).resolves.toEqual(technicians);

      expect(mockAuthService.findTechnicians).toHaveBeenCalled();
    });
  });

  describe('managerTest', () => {
    it('should return the estate management access message', () => {
      expect(controller.managerTest()).toEqual({
        message: 'Access granted to estate management.',
      });
    });
  });
});
