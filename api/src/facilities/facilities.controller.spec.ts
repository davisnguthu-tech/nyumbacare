import { Test, TestingModule } from '@nestjs/testing';

import { FacilitiesController } from './facilities.controller';
import { FacilitiesService } from './facilities.service';

import { JwtAuthGuard } from '../auth/jwt-auth.guard/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard/roles.guard';

describe('FacilitiesController', () => {
  let controller: FacilitiesController;

  const mockFacilitiesService = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [FacilitiesController],
      providers: [
        {
          provide: FacilitiesService,
          useValue: mockFacilitiesService,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .compile();

    controller = module.get<FacilitiesController>(
      FacilitiesController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all facilities', async () => {
      const facilities = [
        { id: 1, name: 'Communal Hall', requiresBooking: true },
        { id: 2, name: 'Swimming Pool', requiresBooking: false },
      ];

      mockFacilitiesService.findAll.mockResolvedValue(facilities);

      await expect(
        controller.findAll(),
      ).resolves.toEqual(facilities);

      expect(
        mockFacilitiesService.findAll,
      ).toHaveBeenCalledTimes(1);
    });
  });

  describe('findOne', () => {
    it('should return one facility by ID', async () => {
      const facility = {
        id: 1,
        name: 'Communal Hall',
        requiresBooking: true,
      };

      mockFacilitiesService.findOne.mockResolvedValue(facility);

      await expect(
        controller.findOne(1),
      ).resolves.toEqual(facility);

      expect(
        mockFacilitiesService.findOne,
      ).toHaveBeenCalledWith(1);
    });
  });

  describe('create', () => {
    it('should pass facility data to the service', async () => {
      const facilityData = {
        name: 'Communal Hall',
        description: 'Shared community event hall',
        requiresBooking: true,
        estateId: 1,
      };

      const createdFacility = {
        id: 1,
        ...facilityData,
      };

      mockFacilitiesService.create.mockResolvedValue(createdFacility);

      await expect(
        controller.create(facilityData),
      ).resolves.toEqual(createdFacility);

      expect(
        mockFacilitiesService.create,
      ).toHaveBeenCalledWith(facilityData);
    });
  });
});