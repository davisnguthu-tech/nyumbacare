import { Injectable } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async getOverview() {
    const [
      totalEstates,
      totalBuildings,
      totalUnits,
      occupiedUnits,
      vacantUnits,
      unitsUnderMaintenance,
      totalResidents,
      totalMaintenanceRequests,
      submittedMaintenance,
      reviewedMaintenance,
      assignedMaintenance,
      inProgressMaintenance,
      completedMaintenance,
      totalBookings,
      pendingBookings,
      approvedBookings,
      rejectedBookings,
      cancelledBookings,
      totalEnvironmentalReports,
      submittedEnvironmentalReports,
      underReviewEnvironmentalReports,
      actionTakenEnvironmentalReports,
      resolvedEnvironmentalReports,
      totalSustainabilityReports,
    ] = await Promise.all([
      this.prisma.estate.count(),
      this.prisma.building.count(),
      this.prisma.unit.count(),
      this.prisma.unit.count({ where: { status: 'OCCUPIED' } }),
      this.prisma.unit.count({ where: { status: 'VACANT' } }),
      this.prisma.unit.count({ where: { status: 'UNDER_MAINTENANCE' } }),
      this.prisma.resident.count(),
      this.prisma.maintenanceRequest.count(),
      this.prisma.maintenanceRequest.count({ where: { status: 'SUBMITTED' } }),
      this.prisma.maintenanceRequest.count({ where: { status: 'REVIEWED' } }),
      this.prisma.maintenanceRequest.count({ where: { status: 'ASSIGNED' } }),
      this.prisma.maintenanceRequest.count({ where: { status: 'IN_PROGRESS' } }),
      this.prisma.maintenanceRequest.count({ where: { status: 'COMPLETED' } }),
      this.prisma.facilityBooking.count(),
      this.prisma.facilityBooking.count({ where: { status: 'PENDING' } }),
      this.prisma.facilityBooking.count({ where: { status: 'APPROVED' } }),
      this.prisma.facilityBooking.count({ where: { status: 'REJECTED' } }),
      this.prisma.facilityBooking.count({ where: { status: 'CANCELLED' } }),
      this.prisma.environmentalReport.count(),
      this.prisma.environmentalReport.count({ where: { status: 'SUBMITTED' } }),
      this.prisma.environmentalReport.count({ where: { status: 'UNDER_REVIEW' } }),
      this.prisma.environmentalReport.count({ where: { status: 'ACTION_TAKEN' } }),
      this.prisma.environmentalReport.count({ where: { status: 'RESOLVED' } }),
      this.prisma.sustainabilityReport.count(),
    ]);

    return {
      estates: {
        total: totalEstates,
      },

      buildings: {
        total: totalBuildings,
      },

      units: {
        total: totalUnits,
        occupied: occupiedUnits,
        vacant: vacantUnits,
        underMaintenance: unitsUnderMaintenance,
      },

      residents: {
        total: totalResidents,
      },

      maintenance: {
        total: totalMaintenanceRequests,
        submitted: submittedMaintenance,
        reviewed: reviewedMaintenance,
        assigned: assignedMaintenance,
        inProgress: inProgressMaintenance,
        completed: completedMaintenance,
      },

      bookings: {
        total: totalBookings,
        pending: pendingBookings,
        approved: approvedBookings,
        rejected: rejectedBookings,
        cancelled: cancelledBookings,
      },

      environmentalReports: {
        total: totalEnvironmentalReports,
        submitted: submittedEnvironmentalReports,
        underReview: underReviewEnvironmentalReports,
        actionTaken: actionTakenEnvironmentalReports,
        resolved: resolvedEnvironmentalReports,
      },

      sustainabilityReports: {
        total: totalSustainabilityReports,
      },
    };
  }
}