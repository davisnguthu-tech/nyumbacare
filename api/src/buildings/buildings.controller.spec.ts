import { Test, TestingModule } from '@nestjs/testing';

import { BuildingsController } from './buildings.controller';
import { BuildingsService } from './buildings.service';

import { JwtAuthGuard } from '../auth/jwt-auth.guard/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard/roles.guard';

describe('BuildingsController', () => {
  let controller: BuildingsController;

  const mockBuildingsService = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [BuildingsController],
      providers: [
        {
          provide: BuildingsService,
          useValue: mockBuildingsService,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .compile();

    controller = module.get<BuildingsController>(
      BuildingsController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all buildings', async () => {
      const buildings = [
        { id: 1, name: 'Block A - Kifaru' },
        { id: 2, name: 'Block B - Twiga' },
      ];

      mockBuildingsService.findAll.mockResolvedValue(buildings);

      await expect(controller.findAll()).resolves.toEqual(buildings);

      expect(mockBuildingsService.findAll).toHaveBeenCalledTimes(1);
    });
  });

  describe('findOne', () => {
    it('should return one building by ID', async () => {
      const building = {
        id: 1,
        name: 'Block A - Kifaru',
      };

      mockBuildingsService.findOne.mockResolvedValue(building);

      await expect(controller.findOne(1)).resolves.toEqual(building);

      expect(mockBuildingsService.findOne).toHaveBeenCalledWith(1);
    });
  });

  describe('create', () => {
    it('should pass building data to the service', async () => {
      const buildingData = {
        name: 'Block D - Tembo',
        code: 'D',
        floors: 5,
        estateId: 1,
      };

      const createdBuilding = {
        id: 4,
        ...buildingData,
      };

      mockBuildingsService.create.mockResolvedValue(createdBuilding);

      await expect(
        controller.create(buildingData),
      ).resolves.toEqual(createdBuilding);

      expect(mockBuildingsService.create).toHaveBeenCalledWith(
        buildingData,
      );
    });
  });

  describe('update', () => {
    it('should pass the building ID and update data to the service', async () => {
      const updateData = {
        name: 'Block A - Kifaru Updated',
        floors: 6,
      };

      const updatedBuilding = {
        id: 1,
        ...updateData,
      };

      mockBuildingsService.update.mockResolvedValue(updatedBuilding);

      await expect(
        controller.update(1, updateData),
      ).resolves.toEqual(updatedBuilding);

      expect(mockBuildingsService.update).toHaveBeenCalledWith(
        1,
        updateData,
      );
    });
  });

  describe('remove', () => {
    it('should pass the building ID to the service', async () => {
      const response = {
        message: 'Building deleted successfully.',
      };

      mockBuildingsService.remove.mockResolvedValue(response);

      await expect(
        controller.remove(1),
      ).resolves.toEqual(response);

      expect(mockBuildingsService.remove).toHaveBeenCalledWith(1);
    });
  });
});