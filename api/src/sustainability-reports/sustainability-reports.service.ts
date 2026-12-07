import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateSustainabilityReportDto } from './dto/create-sustainability-report.dto';

@Injectable()
export class SustainabilityReportsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // Create a formal sustainability report
  async create(
    userId: number,
    data: CreateSustainabilityReportDto,
  ) {
    const estate = await this.prisma.estate.findUnique({
      where: {
        id: data.estateId,
      },
    });

    if (!estate) {
      throw new NotFoundException(
        'Estate not found.',
      );
    }

    const periodStart = new Date(data.reportingPeriodStart);
    const periodEnd = new Date(data.reportingPeriodEnd);

    if (periodEnd < periodStart) {
      throw new BadRequestException(
        'Reporting period end date cannot be earlier than the start date.',
      );
    }

    return this.prisma.sustainabilityReport.create({
      data: {
        title: data.title,
        category: data.category,
        description: data.description,
        quantity: data.quantity,
        measurementUnit: data.measurementUnit,
        reportingPeriodStart: periodStart,
        reportingPeriodEnd: periodEnd,
        actionsTaken: data.actionsTaken,
        recommendations: data.recommendations,
        estateId: data.estateId,
        submittedById: userId,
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
  }

  // View all sustainability reports
  async findAll() {
    return this.prisma.sustainabilityReport.findMany({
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
  }

  // View one sustainability report
  async findOne(id: number) {
    const report = await this.prisma.sustainabilityReport.findUnique({
      where: {
        id,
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

    if (!report) {
      throw new NotFoundException(
        'Sustainability report not found.',
      );
    }

    return report;
  }
}