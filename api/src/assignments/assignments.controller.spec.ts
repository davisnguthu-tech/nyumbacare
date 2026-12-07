import { Test, TestingModule } from '@nestjs/testing';

import { AssignmentsController } from './assignments.controller';
import { AssignmentsService } from './assignments.service';

describe('AssignmentsController', () => {
  let controller: AssignmentsController;
  let service: AssignmentsService;

  const mockAssignmentsService = {
    findAll: jest.fn(),
    findByUnit: jest.fn(),
    create: jest.fn(),
    endAssignment: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AssignmentsController],
      providers: [
        {
          provide: AssignmentsService,
          useValue: mockAssignmentsService,
        },
      ],
    }).compile();

    controller = module.get<AssignmentsController>(
      AssignmentsController,
    );

    service = module.get<AssignmentsService>(
      AssignmentsService,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all occupancy assignments', async () => {
      const expectedResult = [
        { id: 1, residentId: 1, unitId: 1 },
        { id: 2, residentId: 2, unitId: 2 },
      ];

      mockAssignmentsService.findAll.mockResolvedValue(
        expectedResult,
      );

      await expect(controller.findAll()).resolves.toEqual(
        expectedResult,
      );

      expect(service.findAll).toHaveBeenCalled();
    });
  });

  describe('findByUnit', () => {
    it('should return occupancy history for a unit', async () => {
      const expectedResult = [
        { id: 1, residentId: 1, unitId: 3 },
      ];

      mockAssignmentsService.findByUnit.mockResolvedValue(
        expectedResult,
      );

      await expect(
        controller.findByUnit(3),
      ).resolves.toEqual(expectedResult);

      expect(service.findByUnit).toHaveBeenCalledWith(3);
    });
  });

  describe('create', () => {
    it('should create an occupancy assignment', async () => {
      const data = {
        residentId: 4,
        unitId: 3,
        occupancyType: 'TENANT',
        monthlyRent: 15000,
        startDate: '2026-12-01',
      };

      const expectedResult = {
        id: 5,
        ...data,
      };

      mockAssignmentsService.create.mockResolvedValue(
        expectedResult,
      );

      await expect(
        controller.create(data),
      ).resolves.toEqual(expectedResult);

      expect(service.create).toHaveBeenCalledWith(data);
    });
  });

  describe('endAssignment', () => {
    it('should end an occupancy assignment by ID', async () => {
      const expectedResult = {
        id: 5,
        endDate: new Date('2026-12-06'),
      };

      mockAssignmentsService.endAssignment.mockResolvedValue(
        expectedResult,
      );

      await expect(
        controller.endAssignment(5),
      ).resolves.toEqual(expectedResult);

      expect(service.endAssignment).toHaveBeenCalledWith(5);
    });
  });
});