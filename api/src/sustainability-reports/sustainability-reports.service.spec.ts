import {
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';

import { SustainabilityReportsService } from './sustainability-reports.service';
import { PrismaService } from '../prisma/prisma.service';

describe('SustainabilityReportsService', () => {
  let service: SustainabilityReportsService;

  const mockPrisma = {
    estate: {
      findUnique: jest.fn(),
    },
    sustainabilityReport: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
    },
  };

  const estate = {
    id: 1,
    name: 'Mwangaza Court',
  };

  const createData = {
    title: 'Annual Water Consumption Report',
    category: 'WATER_CONSERVATION',
    description: 'Annual estate water consumption summary.',
    quantity: 12500,
    measurementUnit: 'LITRES',
    reportingPeriodStart: '2026-01-01',
    reportingPeriodEnd: '2026-12-31',
    actionsTaken: 'Installed water-saving fixtures.',
    recommendations: 'Continue monitoring water consumption.',
    estateId: 1,
  };

  const report = {
    id: 10,
    ...createData,
    reportingPeriodStart: new Date('2026-01-01'),
    reportingPeriodEnd: new Date('2026-12-31'),
    submittedById: 5,
  };

  beforeEach(() => {
    jest.clearAllMocks();

    service = new SustainabilityReportsService(
      mockPrisma as unknown as PrismaService,
    );
  });

  describe('create', () => {
    it('should reject an estate that does not exist', async () => {
      mockPrisma.estate.findUnique.mockResolvedValue(null);

      await expect(
        service.create(5, createData as any),
      ).rejects.toThrow(NotFoundException);

      expect(mockPrisma.sustainabilityReport.create).not.toHaveBeenCalled();
    });

    it('should reject a reporting period where the end date is earlier than the start date', async () => {
      mockPrisma.estate.findUnique.mockResolvedValue(estate);

      await expect(
        service.create(5, {
          ...createData,
          reportingPeriodStart: '2026-12-31',
          reportingPeriodEnd: '2026-01-01',
        } as any),
      ).rejects.toThrow(BadRequestException);

      expect(mockPrisma.sustainabilityReport.create).not.toHaveBeenCalled();
    });

    it('should create a sustainability report with the correct estate and submitting user', async () => {
      mockPrisma.estate.findUnique.mockResolvedValue(estate);
      mockPrisma.sustainabilityReport.create.mockResolvedValue(report);

      const result = await service.create(5, createData as any);

      expect(result).toEqual(report);

      expect(mockPrisma.estate.findUnique).toHaveBeenCalledWith({
        where: {
          id: 1,
        },
      });

      expect(mockPrisma.sustainabilityReport.create).toHaveBeenCalledWith({
        data: {
          title: createData.title,
          category: createData.category,
          description: createData.description,
          quantity: createData.quantity,
          measurementUnit: createData.measurementUnit,
          reportingPeriodStart: new Date('2026-01-01'),
          reportingPeriodEnd: new Date('2026-12-31'),
          actionsTaken: createData.actionsTaken,
          recommendations: createData.recommendations,
          estateId: 1,
          submittedById: 5,
        },
        include: {
          estate: true,
          submittedBy: {
            select: {
              id: true,
              email: true,
              role: true,
            },
          },
        },
      });
    });

    it('should allow a reporting period with the same start and end date', async () => {
      mockPrisma.estate.findUnique.mockResolvedValue(estate);
      mockPrisma.sustainabilityReport.create.mockResolvedValue({
        ...report,
        reportingPeriodStart: new Date('2026-06-15'),
        reportingPeriodEnd: new Date('2026-06-15'),
      });

      await service.create(5, {
        ...createData,
        reportingPeriodStart: '2026-06-15',
        reportingPeriodEnd: '2026-06-15',
      } as any);

      expect(mockPrisma.sustainabilityReport.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            reportingPeriodStart: new Date('2026-06-15'),
            reportingPeriodEnd: new Date('2026-06-15'),
          }),
        }),
      );
    });
  });

  describe('findAll', () => {
    it('should retrieve all sustainability reports ordered by reporting period', async () => {
      mockPrisma.sustainabilityReport.findMany.mockResolvedValue([report]);

      const result = await service.findAll();

      expect(result).toEqual([report]);

      expect(mockPrisma.sustainabilityReport.findMany).toHaveBeenCalledWith({
        include: {
          estate: true,
          submittedBy: {
            select: {
              id: true,
              email: true,
              role: true,
            },
          },
        },
        orderBy: {
          reportingPeriodStart: 'desc',
        },
      });
    });
  });

  describe('findOne', () => {
    it('should retrieve a sustainability report by ID', async () => {
      mockPrisma.sustainabilityReport.findUnique.mockResolvedValue(report);

      const result = await service.findOne(10);

      expect(result).toEqual(report);

      expect(mockPrisma.sustainabilityReport.findUnique).toHaveBeenCalledWith({
        where: {
          id: 10,
        },
        include: {
          estate: true,
          submittedBy: {
            select: {
              id: true,
              email: true,
              role: true,
            },
          },
        },
      });
    });

    it('should reject a sustainability report that does not exist', async () => {
      mockPrisma.sustainabilityReport.findUnique.mockResolvedValue(null);

      await expect(
        service.findOne(99),
      ).rejects.toThrow(NotFoundException);
    });
  });
});