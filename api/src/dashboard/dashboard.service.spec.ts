import { DashboardService } from './dashboard.service';
import { PrismaService } from '../prisma/prisma.service';

describe('DashboardService', () => {
  let service: DashboardService;

  const mockPrisma = {
    estate: {
      count: jest.fn(),
    },
    building: {
      count: jest.fn(),
    },
    unit: {
      count: jest.fn(),
    },
    resident: {
      count: jest.fn(),
    },
    maintenanceRequest: {
      count: jest.fn(),
    },
    facilityBooking: {
      count: jest.fn(),
    },
    environmentalReport: {
      count: jest.fn(),
    },
    sustainabilityReport: {
      count: jest.fn(),
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();

    service = new DashboardService(
      mockPrisma as unknown as PrismaService,
    );
  });

  describe('getOverview', () => {
    it('should return all dashboard statistics grouped correctly', async () => {
      mockPrisma.estate.count.mockResolvedValue(1);
      mockPrisma.building.count.mockResolvedValue(3);
      mockPrisma.unit.count
        .mockResolvedValueOnce(12)
        .mockResolvedValueOnce(7)
        .mockResolvedValueOnce(5)
        .mockResolvedValueOnce(0);

      mockPrisma.resident.count.mockResolvedValue(9);

      mockPrisma.maintenanceRequest.count
        .mockResolvedValueOnce(5)
        .mockResolvedValueOnce(1)
        .mockResolvedValueOnce(1)
        .mockResolvedValueOnce(1)
        .mockResolvedValueOnce(1)
        .mockResolvedValueOnce(1);

      mockPrisma.facilityBooking.count
        .mockResolvedValueOnce(4)
        .mockResolvedValueOnce(1)
        .mockResolvedValueOnce(1)
        .mockResolvedValueOnce(1)
        .mockResolvedValueOnce(1);

      mockPrisma.environmentalReport.count
        .mockResolvedValueOnce(6)
        .mockResolvedValueOnce(2)
        .mockResolvedValueOnce(1)
        .mockResolvedValueOnce(1)
        .mockResolvedValueOnce(2);

      mockPrisma.sustainabilityReport.count.mockResolvedValue(3);

      const result = await service.getOverview();

      expect(result).toEqual({
        estates: {
          total: 1,
        },
        buildings: {
          total: 3,
        },
        units: {
          total: 12,
          occupied: 7,
          vacant: 5,
          underMaintenance: 0,
        },
        residents: {
          total: 9,
        },
        maintenance: {
          total: 5,
          submitted: 1,
          reviewed: 1,
          assigned: 1,
          inProgress: 1,
          completed: 1,
        },
        bookings: {
          total: 4,
          pending: 1,
          approved: 1,
          rejected: 1,
          cancelled: 1,
        },
        environmentalReports: {
          total: 6,
          submitted: 2,
          underReview: 1,
          actionTaken: 1,
          resolved: 2,
        },
        sustainabilityReports: {
          total: 3,
        },
      });
    });

    it('should request all 24 database counts', async () => {
      mockPrisma.estate.count.mockResolvedValue(0);
      mockPrisma.building.count.mockResolvedValue(0);
      mockPrisma.unit.count.mockResolvedValue(0);
      mockPrisma.resident.count.mockResolvedValue(0);
      mockPrisma.maintenanceRequest.count.mockResolvedValue(0);
      mockPrisma.facilityBooking.count.mockResolvedValue(0);
      mockPrisma.environmentalReport.count.mockResolvedValue(0);
      mockPrisma.sustainabilityReport.count.mockResolvedValue(0);

      await service.getOverview();

      expect(mockPrisma.estate.count).toHaveBeenCalledTimes(1);
      expect(mockPrisma.building.count).toHaveBeenCalledTimes(1);
      expect(mockPrisma.unit.count).toHaveBeenCalledTimes(4);
      expect(mockPrisma.resident.count).toHaveBeenCalledTimes(1);
      expect(mockPrisma.maintenanceRequest.count).toHaveBeenCalledTimes(6);
      expect(mockPrisma.facilityBooking.count).toHaveBeenCalledTimes(5);
      expect(mockPrisma.environmentalReport.count).toHaveBeenCalledTimes(5);
      expect(mockPrisma.sustainabilityReport.count).toHaveBeenCalledTimes(1);
    });

    it('should use the correct unit status filters', async () => {
      mockPrisma.estate.count.mockResolvedValue(0);
      mockPrisma.building.count.mockResolvedValue(0);
      mockPrisma.unit.count.mockResolvedValue(0);
      mockPrisma.resident.count.mockResolvedValue(0);
      mockPrisma.maintenanceRequest.count.mockResolvedValue(0);
      mockPrisma.facilityBooking.count.mockResolvedValue(0);
      mockPrisma.environmentalReport.count.mockResolvedValue(0);
      mockPrisma.sustainabilityReport.count.mockResolvedValue(0);

      await service.getOverview();

      expect(mockPrisma.unit.count).toHaveBeenNthCalledWith(1);
      expect(mockPrisma.unit.count).toHaveBeenNthCalledWith(2, {
        where: { status: 'OCCUPIED' },
      });
      expect(mockPrisma.unit.count).toHaveBeenNthCalledWith(3, {
        where: { status: 'VACANT' },
      });
      expect(mockPrisma.unit.count).toHaveBeenNthCalledWith(4, {
        where: { status: 'UNDER_MAINTENANCE' },
      });
    });

    it('should use the correct maintenance, booking and environmental status filters', async () => {
      mockPrisma.estate.count.mockResolvedValue(0);
      mockPrisma.building.count.mockResolvedValue(0);
      mockPrisma.unit.count.mockResolvedValue(0);
      mockPrisma.resident.count.mockResolvedValue(0);
      mockPrisma.maintenanceRequest.count.mockResolvedValue(0);
      mockPrisma.facilityBooking.count.mockResolvedValue(0);
      mockPrisma.environmentalReport.count.mockResolvedValue(0);
      mockPrisma.sustainabilityReport.count.mockResolvedValue(0);

      await service.getOverview();

      expect(mockPrisma.maintenanceRequest.count).toHaveBeenNthCalledWith(1);
      expect(mockPrisma.maintenanceRequest.count).toHaveBeenNthCalledWith(2, {
        where: { status: 'SUBMITTED' },
      });
      expect(mockPrisma.maintenanceRequest.count).toHaveBeenNthCalledWith(3, {
        where: { status: 'REVIEWED' },
      });
      expect(mockPrisma.maintenanceRequest.count).toHaveBeenNthCalledWith(4, {
        where: { status: 'ASSIGNED' },
      });
      expect(mockPrisma.maintenanceRequest.count).toHaveBeenNthCalledWith(5, {
        where: { status: 'IN_PROGRESS' },
      });
      expect(mockPrisma.maintenanceRequest.count).toHaveBeenNthCalledWith(6, {
        where: { status: 'COMPLETED' },
      });

      expect(mockPrisma.facilityBooking.count).toHaveBeenNthCalledWith(1);
      expect(mockPrisma.facilityBooking.count).toHaveBeenNthCalledWith(2, {
        where: { status: 'PENDING' },
      });
      expect(mockPrisma.facilityBooking.count).toHaveBeenNthCalledWith(3, {
        where: { status: 'APPROVED' },
      });
      expect(mockPrisma.facilityBooking.count).toHaveBeenNthCalledWith(4, {
        where: { status: 'REJECTED' },
      });
      expect(mockPrisma.facilityBooking.count).toHaveBeenNthCalledWith(5, {
        where: { status: 'CANCELLED' },
      });

      expect(mockPrisma.environmentalReport.count).toHaveBeenNthCalledWith(1);
      expect(mockPrisma.environmentalReport.count).toHaveBeenNthCalledWith(2, {
        where: { status: 'SUBMITTED' },
      });
      expect(mockPrisma.environmentalReport.count).toHaveBeenNthCalledWith(3, {
        where: { status: 'UNDER_REVIEW' },
      });
      expect(mockPrisma.environmentalReport.count).toHaveBeenNthCalledWith(4, {
        where: { status: 'ACTION_TAKEN' },
      });
      expect(mockPrisma.environmentalReport.count).toHaveBeenNthCalledWith(5, {
        where: { status: 'RESOLVED' },
      });
    });

    it('should return zero for all statistics when the database has no records', async () => {
      mockPrisma.estate.count.mockResolvedValue(0);
      mockPrisma.building.count.mockResolvedValue(0);
      mockPrisma.unit.count.mockResolvedValue(0);
      mockPrisma.resident.count.mockResolvedValue(0);
      mockPrisma.maintenanceRequest.count.mockResolvedValue(0);
      mockPrisma.facilityBooking.count.mockResolvedValue(0);
      mockPrisma.environmentalReport.count.mockResolvedValue(0);
      mockPrisma.sustainabilityReport.count.mockResolvedValue(0);

      const result = await service.getOverview();

      expect(result).toEqual({
        estates: { total: 0 },
        buildings: { total: 0 },
        units: {
          total: 0,
          occupied: 0,
          vacant: 0,
          underMaintenance: 0,
        },
        residents: { total: 0 },
        maintenance: {
          total: 0,
          submitted: 0,
          reviewed: 0,
          assigned: 0,
          inProgress: 0,
          completed: 0,
        },
        bookings: {
          total: 0,
          pending: 0,
          approved: 0,
          rejected: 0,
          cancelled: 0,
        },
        environmentalReports: {
          total: 0,
          submitted: 0,
          underReview: 0,
          actionTaken: 0,
          resolved: 0,
        },
        sustainabilityReports: { total: 0 },
      });
    });
  });
});