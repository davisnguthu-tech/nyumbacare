
import { Test, TestingModule } from '@nestjs/testing';
import { EnvironmentalReportsController } from './environmental-reports.controller';
import { EnvironmentalReportsService } from './environmental-reports.service';
import { EnvironmentalReportStatus } from '../generated/prisma/client';

describe('EnvironmentalReportsController', () => {
  let controller: EnvironmentalReportsController;

  const mockEnvironmentalReportsService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    review: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [EnvironmentalReportsController],
      providers: [
        {
          provide: EnvironmentalReportsService,
          useValue: mockEnvironmentalReportsService,
        },
      ],
    }).compile();

    controller = module.get<EnvironmentalReportsController>(
      EnvironmentalReportsController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should submit an environmental report for the authenticated resident', () => {
      const request = {
        user: { id: 5 },
      };

      const data = {
        title: 'Waste accumulation near Block A',
        description: 'Waste has accumulated near the entrance.',
        location: 'Block A entrance',
      };

      const result = {
        id: 1,
        ...data,
        reportedById: 5,
      };

      mockEnvironmentalReportsService.create.mockReturnValue(result);

      expect(controller.create(request, data as any)).toEqual(result);
      expect(mockEnvironmentalReportsService.create).toHaveBeenCalledWith(
        5,
        data,
      );
    });
  });

  describe('findAll', () => {
    it('should return all environmental reports', () => {
      const reports = [{ id: 1 }, { id: 2 }];

      mockEnvironmentalReportsService.findAll.mockReturnValue(reports);

      expect(controller.findAll()).toEqual(reports);
      expect(mockEnvironmentalReportsService.findAll).toHaveBeenCalledTimes(1);
    });
  });

  describe('findOne', () => {
    it('should return one environmental report by ID', () => {
      const report = { id: 1 };

      mockEnvironmentalReportsService.findOne.mockReturnValue(report);

      expect(controller.findOne(1)).toEqual(report);
      expect(mockEnvironmentalReportsService.findOne).toHaveBeenCalledWith(1);
    });
  });

  describe('review', () => {
    it('should review an environmental report using the manager ID and supplied action', () => {
      const request = {
        user: { id: 2 },
      };

      const data = {
        status: EnvironmentalReportStatus.ACTION_TAKEN,
        actionTaken: 'Waste collection arranged.',
      };

      const result = {
        id: 1,
        status: data.status,
        actionTaken: data.actionTaken,
      };

      mockEnvironmentalReportsService.review.mockReturnValue(result);

      expect(controller.review(1, request, data)).toEqual(result);
      expect(mockEnvironmentalReportsService.review).toHaveBeenCalledWith(
        1,
        2,
        data.status,
        data.actionTaken,
      );
    });
  });
});
