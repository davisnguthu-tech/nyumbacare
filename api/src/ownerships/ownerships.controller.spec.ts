
import { Test, TestingModule } from '@nestjs/testing';

import { OwnershipsController } from './ownerships.controller';
import { OwnershipsService } from './ownerships.service';

describe('OwnershipsController', () => {
  let controller: OwnershipsController;
  let service: OwnershipsService;

  const mockOwnershipsService = {
    findAll: jest.fn(),
    findByUnit: jest.fn(),
    create: jest.fn(),
    transferOwnership: jest.fn(),
    endOwnership: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [OwnershipsController],
      providers: [
        {
          provide: OwnershipsService,
          useValue: mockOwnershipsService,
        },
      ],
    }).compile();

    controller = module.get<OwnershipsController>(
      OwnershipsController,
    );

    service = module.get<OwnershipsService>(
      OwnershipsService,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all ownership records', async () => {
      const expectedResult = [
        { id: 1, residentId: 1, unitId: 1 },
        { id: 2, residentId: 2, unitId: 2 },
      ];

      mockOwnershipsService.findAll.mockResolvedValue(expectedResult);

      await expect(controller.findAll()).resolves.toEqual(expectedResult);

      expect(service.findAll).toHaveBeenCalled();
    });
  });

  describe('findByUnit', () => {
    it('should return ownership history for a unit', async () => {
      const expectedResult = [
        { id: 1, residentId: 1, unitId: 3 },
      ];

      mockOwnershipsService.findByUnit.mockResolvedValue(expectedResult);

      await expect(
        controller.findByUnit(3),
      ).resolves.toEqual(expectedResult);

      expect(service.findByUnit).toHaveBeenCalledWith(3);
    });
  });

  describe('create', () => {
    it('should register a new unit owner', async () => {
      const data = {
        residentId: 4,
        unitId: 3,
        startDate: '2026-12-01',
      };

      const expectedResult = {
        id: 5,
        ...data,
      };

      mockOwnershipsService.create.mockResolvedValue(expectedResult);

      await expect(
        controller.create(data),
      ).resolves.toEqual(expectedResult);

      expect(service.create).toHaveBeenCalledWith(data);
    });
  });

  describe('transferOwnership', () => {
    it('should transfer a unit to a new owner', async () => {
      const data = {
        residentId: 6,
        startDate: '2026-12-09',
      };

      const expectedResult = {
        id: 7,
        residentId: 6,
        unitId: 3,
      };

      mockOwnershipsService.transferOwnership.mockResolvedValue(
        expectedResult,
      );

      await expect(
        controller.transferOwnership(5, data),
      ).resolves.toEqual(expectedResult);

      expect(service.transferOwnership).toHaveBeenCalledWith(5, data);
    });
  });

  describe('endOwnership', () => {
    it('should end an ownership record by ID', async () => {
      const expectedResult = {
        id: 5,
        endDate: new Date('2026-12-06'),
      };

      mockOwnershipsService.endOwnership.mockResolvedValue(expectedResult);

      await expect(
        controller.endOwnership(5),
      ).resolves.toEqual(expectedResult);

      expect(service.endOwnership).toHaveBeenCalledWith(5);
    });
  });
});
