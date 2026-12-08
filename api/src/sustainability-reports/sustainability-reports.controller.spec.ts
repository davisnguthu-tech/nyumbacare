
import { Test, TestingModule } from '@nestjs/testing';
import { SustainabilityReportsController } from './sustainability-reports.controller';
import { SustainabilityReportsService } from './sustainability-reports.service';

describe('SustainabilityReportsController', () => {
  let controller: SustainabilityReportsController;

  const mockSustainabilityReportsService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [SustainabilityReportsController],
      providers: [
        {
          provide: SustainabilityReportsService,
          useValue: mockSustainabilityReportsService,
        },
      ],
    }).compile();

    controller = module.get<SustainabilityReportsController>(
      SustainabilityReportsController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a sustainability report using the authenticated manager ID', () => {
      const request = {
        user: { id: 2 },
      };

      const data = {
        category: 'WATER',
        quantity: 12500,
        unit: 'litres',
        reportingPeriod: 'October–December 2026',
      };

      const result = {
        id: 1,
        ...data,
        submittedById: 2,
      };

      mockSustainabilityReportsService.create.mockReturnValue(result);

      expect(controller.create(request, data as any)).toEqual(result);
      expect(mockSustainabilityReportsService.create).toHaveBeenCalledWith(
        2,
        data,
      );
    });
  });

  describe('findAll', () => {
    it('should return all sustainability reports', () => {
      const reports = [{ id: 1 }, { id: 2 }];

      mockSustainabilityReportsService.findAll.mockReturnValue(reports);

      expect(controller.findAll()).toEqual(reports);
      expect(mockSustainabilityReportsService.findAll).toHaveBeenCalledTimes(1);
    });
  });

  describe('findOne', () => {
    it('should return one sustainability report by ID', () => {
      const report = { id: 1 };

      mockSustainabilityReportsService.findOne.mockReturnValue(report);

      expect(controller.findOne(1)).toEqual(report);
      expect(mockSustainabilityReportsService.findOne).toHaveBeenCalledWith(1);
    });
  });
});
