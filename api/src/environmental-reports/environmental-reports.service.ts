
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateEnvironmentalReportDto } from './dto/create-environmental-report.dto';
import { EnvironmentalReportStatus } from '../generated/prisma/client';

@Injectable()
export class EnvironmentalReportsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // Residents submit environmental reports
  async create(userId: number, data: CreateEnvironmentalReportDto) {
    const resident = await this.prisma.resident.findUnique({
      where: {
        userId,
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

    if (!resident) {
      throw new NotFoundException(
        'Resident profile not found.',
      );
    }

    const activeAssignment = resident.unitAssignments[0];

    if (!activeAssignment) {
      throw new ForbiddenException(
        'You must have an active unit assignment to submit an environmental report.',
      );
    }

    const estateId = activeAssignment.unit.building.estateId;

    return this.prisma.environmentalReport.create({
      data: {
        title: data.title,
        description: data.description,
        category: data.category,
        location: data.location,
        residentId: resident.id,
        estateId,
      },
      include: {
        resident: true,
        estate: true,
      },
    });
  }

  // Residents retrieve only their own environmental reports
  async findMyReports(userId: number) {
    const resident = await this.prisma.resident.findUnique({
      where: {
        userId,
      },
    });

    if (!resident) {
      throw new NotFoundException(
        'Resident profile not found.',
      );
    }

    return this.prisma.environmentalReport.findMany({
      where: {
        residentId: resident.id,
      },
      include: {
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
  }

  // Managers and administrators view all reports
  async findAll() {
    return this.prisma.environmentalReport.findMany({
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
  }

  // View one environmental report
  async findOne(id: number) {
    const report = await this.prisma.environmentalReport.findUnique({
      where: {
        id,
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

    if (!report) {
      throw new NotFoundException(
        'Environmental report not found.',
      );
    }

    return report;
  }

  // Update report status and record action taken
  async review(
    id: number,
    managerId: number,
    status: EnvironmentalReportStatus,
    actionTaken?: string,
  ) {
    const report = await this.prisma.environmentalReport.findUnique({
      where: {
        id,
      },
    });

    if (!report) {
      throw new NotFoundException(
        'Environmental report not found.',
      );
    }

    const allowedStatuses: EnvironmentalReportStatus[] = [
      EnvironmentalReportStatus.UNDER_REVIEW,
      EnvironmentalReportStatus.ACTION_TAKEN,
      EnvironmentalReportStatus.RESOLVED,
    ];

    if (!allowedStatuses.includes(status)) {
      throw new ForbiddenException(
        'Invalid environmental report status.',
      );
    }

    if (
      status === EnvironmentalReportStatus.ACTION_TAKEN &&
      !actionTaken?.trim()
    ) {
      throw new ForbiddenException(
        'Please describe the action taken.',
      );
    }

    return this.prisma.environmentalReport.update({
      where: {
        id,
      },
      data: {
        status,
        actionTaken,
        reviewedById: managerId,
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
  }
}
