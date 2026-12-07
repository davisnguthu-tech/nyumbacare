import { Test, TestingModule } from '@nestjs/testing';

import { ResidentsController } from './residents.controller';
import { ResidentsService } from './residents.service';

import { JwtAuthGuard } from '../auth/jwt-auth.guard/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard/roles.guard';

describe('ResidentsController', () => {
  let controller: ResidentsController;

  const mockResidentsService = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ResidentsController],
      providers: [
        {
          provide: ResidentsService,
          useValue: mockResidentsService,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .compile();

    controller = module.get<ResidentsController>(
      ResidentsController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all residents from the service', async () => {
      const residents = [
        { id: 1, fullName: 'Wanjiku Kamau' },
        { id: 2, fullName: 'Brian Otieno' },
      ];

      mockResidentsService.findAll.mockResolvedValue(residents);

      await expect(controller.findAll()).resolves.toEqual(residents);

      expect(mockResidentsService.findAll).toHaveBeenCalledTimes(1);
    });
  });

  describe('findOne', () => {
    it('should return one resident from the service', async () => {
      const resident = {
        id: 1,
        fullName: 'Wanjiku Kamau',
      };

      mockResidentsService.findOne.mockResolvedValue(resident);

      await expect(controller.findOne(1)).resolves.toEqual(resident);

      expect(mockResidentsService.findOne).toHaveBeenCalledWith(1);
    });
  });

  describe('create', () => {
    it('should pass the resident data to the service', async () => {
      const residentData = {
        fullName: 'John Mwangi',
        email: 'john@example.com',
        phone: '0712345678',
        password: 'SecurePassword@2026',
      };

      const createdResident = {
        id: 3,
        fullName: 'John Mwangi',
      };

      mockResidentsService.create.mockResolvedValue(createdResident);

      await expect(
        controller.create(residentData),
      ).resolves.toEqual(createdResident);

      expect(mockResidentsService.create).toHaveBeenCalledWith(
        residentData,
      );
    });
  });
});