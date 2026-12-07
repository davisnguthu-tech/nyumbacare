import {
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';

import { EnvironmentalReportsService } from './environmental-reports.service';
import { PrismaService } from '../prisma/prisma.service';
import { EnvironmentalReportStatus } from '../generated/prisma/client';

describe('EnvironmentalReportsService', () => {
  let service: EnvironmentalReportsService;

  const mockPrisma = {
    resident: {
      findUnique: jest.fn(),
    },
    environmentalReport: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  };

  const resident = {
    id: 3,
    userId: 7,
    unitAssignments: [
      {
        id: 1,
        unit: {
          id: 4,
          building: {
            id: 2,
            estateId: 1,
          },
        },
      },
    ],
  };

  const report = {
    id: 10,
    title: 'Waste accumulation near Block A',
    description: 'Waste has accumulated near the collection point.',
    category: 'WASTE_DISPOSAL',
    location: 'Near Block A',
    residentId: 3,
    estateId: 1,
    status: EnvironmentalReportStatus.SUBMITTED,
  };

  beforeEach(() => {
    jest.clearAllMocks();

    service = new EnvironmentalReportsService(
      mockPrisma as unknown as PrismaService,
    );
  });

  describe('create', () => {
    const createData = {
      title: 'Waste accumulation near Block A',
      description: 'Waste has accumulated near the collection point.',
      category: 'WASTE_DISPOSAL',
      location: 'Near Block A',
    };

    it('should reject a user without a resident profile', async () => {
      mockPrisma.resident.findUnique.mockResolvedValue(null);

      await expect(
        service.create(7, createData as any),
      ).rejects.toThrow(NotFoundException);
    });

    it('should reject a resident without an active unit assignment', async () => {
      mockPrisma.resident.findUnique.mockResolvedValue({
        ...resident,
        unitAssignments: [],
      });

      await expect(
        service.create(7, createData as any),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should create an environmental report linked to the resident and estate', async () => {
      mockPrisma.resident.findUnique.mockResolvedValue(resident);
      mockPrisma.environmentalReport.create.mockResolvedValue(report);

      const result = await service.create(7, createData as any);

      expect(result).toEqual(report);

      expect(mockPrisma.resident.findUnique).toHaveBeenCalledWith({
        where: {
          userId: 7,
        },
        include: {
          unitAssignments: {
            where: {
              endDate: null,
            },
            include: {
              unit: {
                include: {
                  building: true,
                },
              },
            },
            take: 1,
          },
        },
      });

      expect(mockPrisma.environmentalReport.create).toHaveBeenCalledWith({
        data: {
          ...createData,
          residentId: 3,
          estateId: 1,
        },
        include: {
          resident: true,
          estate: true,
        },
      });
    });
  });

  describe('findAll', () => {
    it('should retrieve all environmental reports', async () => {
      mockPrisma.environmentalReport.findMany.mockResolvedValue([report]);

      const result = await service.findAll();

      expect(result).toEqual([report]);

      expect(mockPrisma.environmentalReport.findMany).toHaveBeenCalledWith({
        include: {
          resident: true,
          estate: true,
          reviewedBy: {
            select: {
              id: true,
              email: true,
              role: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    });
  });

  describe('findOne', () => {
    it('should retrieve an environmental report by ID', async () => {
      mockPrisma.environmentalReport.findUnique.mockResolvedValue(report);

      const result = await service.findOne(10);

      expect(result).toEqual(report);

      expect(mockPrisma.environmentalReport.findUnique).toHaveBeenCalledWith({
        where: {
          id: 10,
        },
        include: {
          resident: true,
          estate: true,
          reviewedBy: {
            select: {
              id: true,
              email: true,
              role: true,
            },
          },
        },
      });
    });

    it('should reject a report that does not exist', async () => {
      mockPrisma.environmentalReport.findUnique.mockResolvedValue(null);

      await expect(
        service.findOne(99),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('review', () => {
    it('should reject a report that does not exist', async () => {
      mockPrisma.environmentalReport.findUnique.mockResolvedValue(null);

      await expect(
        service.review(
          99,
          5,
          EnvironmentalReportStatus.UNDER_REVIEW,
        ),
      ).rejects.toThrow(NotFoundException);
    });

    it('should reject SUBMITTED as a review status', async () => {
      mockPrisma.environmentalReport.findUnique.mockResolvedValue(report);

      await expect(
        service.review(
          10,
          5,
          EnvironmentalReportStatus.SUBMITTED,
        ),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should reject ACTION_TAKEN without an action description', async () => {
      mockPrisma.environmentalReport.findUnique.mockResolvedValue(report);

      await expect(
        service.review(
          10,
          5,
          EnvironmentalReportStatus.ACTION_TAKEN,
        ),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should reject ACTION_TAKEN with a blank action description', async () => {
      mockPrisma.environmentalReport.findUnique.mockResolvedValue(report);

      await expect(
        service.review(
          10,
          5,
          EnvironmentalReportStatus.ACTION_TAKEN,
          '   ',
        ),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should allow a report to move to UNDER_REVIEW', async () => {
      mockPrisma.environmentalReport.findUnique.mockResolvedValue(report);
      mockPrisma.environmentalReport.update.mockResolvedValue({
        ...report,
        status: EnvironmentalReportStatus.UNDER_REVIEW,
      });

      const result = await service.review(
        10,
        5,
        EnvironmentalReportStatus.UNDER_REVIEW,
      );

      expect(result.status).toBe(
        EnvironmentalReportStatus.UNDER_REVIEW,
      );

      expect(mockPrisma.environmentalReport.update).toHaveBeenCalledWith({
        where: {
          id: 10,
        },
        data: {
          status: EnvironmentalReportStatus.UNDER_REVIEW,
          actionTaken: undefined,
          reviewedById: 5,
        },
        include: {
          resident: true,
          estate: true,
          reviewedBy: {
            select: {
              id: true,
              email: true,
              role: true,
            },
          },
        },
      });
    });

    it('should allow a report to move to ACTION_TAKEN with a description', async () => {
      mockPrisma.environmentalReport.findUnique.mockResolvedValue(report);
      mockPrisma.environmentalReport.update.mockResolvedValue({
        ...report,
        status: EnvironmentalReportStatus.ACTION_TAKEN,
        actionTaken: 'The waste was cleared.',
      });

      const result = await service.review(
        10,
        5,
        EnvironmentalReportStatus.ACTION_TAKEN,
        'The waste was cleared.',
      );

      expect(result.status).toBe(
        EnvironmentalReportStatus.ACTION_TAKEN,
      );

      expect(mockPrisma.environmentalReport.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            id: 10,
          },
          data: {
            status: EnvironmentalReportStatus.ACTION_TAKEN,
            actionTaken: 'The waste was cleared.',
            reviewedById: 5,
          },
        }),
      );
    });

    it('should allow a report to move to RESOLVED', async () => {
      mockPrisma.environmentalReport.findUnique.mockResolvedValue(report);
      mockPrisma.environmentalReport.update.mockResolvedValue({
        ...report,
        status: EnvironmentalReportStatus.RESOLVED,
      });

      const result = await service.review(
        10,
        5,
        EnvironmentalReportStatus.RESOLVED,
      );

      expect(result.status).toBe(
        EnvironmentalReportStatus.RESOLVED,
      );

      expect(mockPrisma.environmentalReport.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            id: 10,
          },
          data: {
            status: EnvironmentalReportStatus.RESOLVED,
            actionTaken: undefined,
            reviewedById: 5,
          },
        }),
      );
    });
  });
});