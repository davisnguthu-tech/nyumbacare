

import {
  Body,
  Controller,
  Get,
  Post,
  Patch,
  Param,
  ParseIntPipe,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

import { EnvironmentalReportsService } from './environmental-reports.service';
import { CreateEnvironmentalReportDto } from './dto/create-environmental-report.dto';
import { EnvironmentalReportStatus } from '../generated/prisma/client';

import { JwtAuthGuard } from '../auth/jwt-auth.guard/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard/roles.guard';
import { Roles } from '../auth/roles.decorator/roles.decorator';

@ApiBearerAuth()
@Controller('environmental-reports')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EnvironmentalReportsController {
  constructor(
    private readonly environmentalReportsService: EnvironmentalReportsService,
  ) {}

  // Residents submit environmental reports
  @Post()
  @Roles('RESIDENT')
  create(
    @Req() request: { user: { id: number } },
    @Body() data: CreateEnvironmentalReportDto,
  ) {
    return this.environmentalReportsService.create(
      request.user.id,
      data,
    );
  }

  // Residents retrieve only their own environmental reports
  @Get('my-reports')
  @Roles('RESIDENT')
  findMyReports(
    @Req() request: { user: { id: number } },
  ) {
    return this.environmentalReportsService.findMyReports(
      request.user.id,
    );
  }

  // Managers and administrators view all reports
  @Get()
  @Roles('ESTATE_MANAGER', 'ADMIN')
  findAll() {
    return this.environmentalReportsService.findAll();
  }

  // View one environmental report
  @Get(':id')
  @Roles('ESTATE_MANAGER', 'ADMIN')
  findOne(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.environmentalReportsService.findOne(id);
  }

  // Managers and administrators review reports
  @Patch(':id/review')
  @Roles('ESTATE_MANAGER', 'ADMIN')
  review(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: { user: { id: number } },
    @Body()
    data: {
      status: EnvironmentalReportStatus;
      actionTaken?: string;
    },
  ) {
    return this.environmentalReportsService.review(
      id,
      request.user.id,
      data.status,
      data.actionTaken,
    );
  }
}
