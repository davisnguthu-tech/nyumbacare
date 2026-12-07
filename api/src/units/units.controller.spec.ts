import { Test, TestingModule } from '@nestjs/testing';

import { UnitsController } from './units.controller';
import { UnitsService } from './units.service';

import { JwtAuthGuard } from '../auth/jwt-auth.guard/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard/roles.guard';

describe('UnitsController', () => {
  let controller: UnitsController;

  const mockUnitsService = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UnitsController],
      providers: [
        {
          provide: UnitsService,
          useValue: mockUnitsService,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .compile();

    controller = module.get<UnitsController>(UnitsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should retrieve units using all supplied filters', async () => {
      const units = [{ id: 1, unitNumber: 'A-001' }];

      mockUnitsService.findAll.mockResolvedValue(units);

      await expect(
        controller.findAll('2', 'ONE_BEDROOM', 'VACANT'),
      ).resolves.toEqual(units);

      expect(mockUnitsService.findAll).toHaveBeenCalledWith({
        buildingId: 2,
        unitType: 'ONE_BEDROOM',
        status: 'VACANT',
      });
    });

    it('should pass undefined for filters that are not supplied', async () => {
      mockUnitsService.findAll.mockResolvedValue([]);

      await expect(
        controller.findAll(),
      ).resolves.toEqual([]);

      expect(mockUnitsService.findAll).toHaveBeenCalledWith({
        buildingId: undefined,
        unitType: undefined,
        status: undefined,
      });
    });

    it('should convert the building ID query parameter to a number', async () => {
      mockUnitsService.findAll.mockResolvedValue([]);

      await controller.findAll('3');

      expect(mockUnitsService.findAll).toHaveBeenCalledWith({
        buildingId: 3,
        unitType: undefined,
        status: undefined,
      });
    });
  });

  describe('findOne', () => {
    it('should retrieve one unit by ID', async () => {
      const unit = {
        id: 1,
        unitNumber: 'A-001',
      };

      mockUnitsService.findOne.mockResolvedValue(unit);

      await expect(
        controller.findOne(1),
      ).resolves.toEqual(unit);

      expect(mockUnitsService.findOne).toHaveBeenCalledWith(1);
    });
  });

  describe('create', () => {
    it('should pass unit data to the service', async () => {
      const unitData = {
        unitNumber: 'D-001',
        floorNumber: 1,
        unitType: 'TWO_BEDROOM',
        monthlyServiceCharge: 2500,
        buildingId: 4,
      };

      const createdUnit = {
        id: 13,
        ...unitData,
      };

      mockUnitsService.create.mockResolvedValue(createdUnit);

      await expect(
        controller.create(unitData),
      ).resolves.toEqual(createdUnit);

      expect(mockUnitsService.create).toHaveBeenCalledWith({
        ...unitData,
        unitType: 'TWO_BEDROOM',
      });
    });
  });

  describe('update', () => {
    it('should pass the unit ID and update data to the service', async () => {
      const updateData = {
        unitNumber: 'A-001-UPDATED',
        floorNumber: 2,
        unitType: 'THREE_BEDROOM',
        status: 'VACANT',
        monthlyServiceCharge: 3000,
      };

      const updatedUnit = {
        id: 1,
        ...updateData,
      };

      mockUnitsService.update.mockResolvedValue(updatedUnit);

      await expect(
        controller.update(1, updateData),
      ).resolves.toEqual(updatedUnit);

      expect(mockUnitsService.update).toHaveBeenCalledWith(1, {
        ...updateData,
        unitType: 'THREE_BEDROOM',
        status: 'VACANT',
      });
    });

    it('should pass undefined for optional update fields', async () => {
      mockUnitsService.update.mockResolvedValue({
        id: 1,
        unitNumber: 'A-001',
      });

      await controller.update(1, {});

      expect(mockUnitsService.update).toHaveBeenCalledWith(1, {
        unitType: undefined,
        status: undefined,
      });
    });
  });

  describe('remove', () => {
    it('should pass the unit ID to the service', async () => {
      const response = {
        message: 'Unit deleted successfully.',
      };

      mockUnitsService.remove.mockResolvedValue(response);

      await expect(
        controller.remove(1),
      ).resolves.toEqual(response);

      expect(mockUnitsService.remove).toHaveBeenCalledWith(1);
    });
  });
});