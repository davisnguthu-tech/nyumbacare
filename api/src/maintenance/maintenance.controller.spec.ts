import { Test, TestingModule } from '@nestjs/testing';

import { MaintenanceController } from './maintenance.controller';
import { MaintenanceService } from './maintenance.service';

import { JwtAuthGuard } from '../auth/jwt-auth.guard/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard/roles.guard';

describe('MaintenanceController', () => {
  let controller: MaintenanceController;

  const mockMaintenanceService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [MaintenanceController],
      providers: [
        {
          provide: MaintenanceService,
          useValue: mockMaintenanceService,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .compile();

    controller = module.get<MaintenanceController>(
      MaintenanceController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should submit a maintenance request using the authenticated user ID', async () => {
      const request = {
        user: {
          id: 5,
        },
      };

      const requestData = {
        unitId: 1,
        title: 'Leaking kitchen tap',
        description: 'The kitchen tap has been leaking.',
        category: 'PLUMBING',
      } as any;

      const createdRequest = {
        id: 1,
        ...requestData,
        residentId: 5,
      };

      mockMaintenanceService.create.mockResolvedValue(createdRequest);

      await expect(
        controller.create(request, requestData),
      ).resolves.toEqual(createdRequest);

      expect(
        mockMaintenanceService.create,
      ).toHaveBeenCalledWith(5, requestData);
    });
  });

  describe('findAll', () => {
    it('should return all maintenance requests', async () => {
      const requests = [
        { id: 1, title: 'Leaking kitchen tap' },
        { id: 2, title: 'Broken corridor light' },
      ];

      mockMaintenanceService.findAll.mockResolvedValue(requests);

      await expect(
        controller.findAll(),
      ).resolves.toEqual(requests);

      expect(
        mockMaintenanceService.findAll,
      ).toHaveBeenCalledTimes(1);
    });
  });

  describe('findOne', () => {
    it('should return one maintenance request by ID', async () => {
      const maintenanceRequest = {
        id: 1,
        title: 'Leaking kitchen tap',
      };

      mockMaintenanceService.findOne.mockResolvedValue(
        maintenanceRequest,
      );

      await expect(
        controller.findOne(1),
      ).resolves.toEqual(maintenanceRequest);

      expect(
        mockMaintenanceService.findOne,
      ).toHaveBeenCalledWith(1);
    });
  });
});