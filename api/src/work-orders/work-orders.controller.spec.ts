
import { Test, TestingModule } from '@nestjs/testing';

import { WorkOrdersController } from './work-orders.controller';
import { WorkOrdersService } from './work-orders.service';

describe('WorkOrdersController', () => {
  let controller: WorkOrdersController;
  let service: WorkOrdersService;

  const mockWorkOrdersService = {
    assign: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    start: jest.fn(),
    complete: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [WorkOrdersController],
      providers: [
        {
          provide: WorkOrdersService,
          useValue: mockWorkOrdersService,
        },
      ],
    }).compile();

    controller = module.get<WorkOrdersController>(
      WorkOrdersController,
    );

    service = module.get<WorkOrdersService>(
      WorkOrdersService,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('assign', () => {
    it('should assign a work order', async () => {
      const data = {
        maintenanceRequestId: 1,
        technicianId: 5,
      };

      const expectedResult = { id: 1, status: 'ASSIGNED' };

      mockWorkOrdersService.assign.mockResolvedValue(expectedResult);

      await expect(controller.assign(data)).resolves.toEqual(
        expectedResult,
      );

      expect(service.assign).toHaveBeenCalledWith(data);
    });
  });

  describe('findAll', () => {
    it('should return work orders using the authenticated user ID and role', async () => {
      const expectedResult = [
        { id: 1, status: 'ASSIGNED' },
        { id: 2, status: 'IN_PROGRESS' },
      ];

      const request = {
        user: {
          id: 5,
          role: 'TECHNICIAN',
        },
      };

      mockWorkOrdersService.findAll.mockResolvedValue(expectedResult);

      await expect(controller.findAll(request)).resolves.toEqual(
        expectedResult,
      );

      expect(service.findAll).toHaveBeenCalledWith(5, 'TECHNICIAN');
    });
  });

  describe('findOne', () => {
    it('should return one work order using the authenticated user ID and role', async () => {
      const expectedResult = {
        id: 1,
        status: 'ASSIGNED',
      };

      const request = {
        user: {
          id: 5,
          role: 'TECHNICIAN',
        },
      };

      mockWorkOrdersService.findOne.mockResolvedValue(expectedResult);

      await expect(
        controller.findOne(1, request),
      ).resolves.toEqual(expectedResult);

      expect(service.findOne).toHaveBeenCalledWith(
        1,
        5,
        'TECHNICIAN',
      );
    });
  });

  describe('start', () => {
    it('should start a work order using the authenticated technician ID', async () => {
      const expectedResult = {
        id: 1,
        status: 'IN_PROGRESS',
      };

      mockWorkOrdersService.start.mockResolvedValue(expectedResult);

      await expect(
        controller.start(1, { user: { id: 5 } }),
      ).resolves.toEqual(expectedResult);

      expect(service.start).toHaveBeenCalledWith(1, 5);
    });
  });

  describe('complete', () => {
    it('should complete a work order using the authenticated technician ID and completion data', async () => {
      const data = {
        notes: 'Replaced the faulty kitchen tap.',
      };

      const expectedResult = {
        id: 1,
        status: 'COMPLETED',
      };

      mockWorkOrdersService.complete.mockResolvedValue(expectedResult);

      await expect(
        controller.complete(1, { user: { id: 5 } }, data),
      ).resolves.toEqual(expectedResult);

      expect(service.complete).toHaveBeenCalledWith(1, 5, data);
    });
  });
});
