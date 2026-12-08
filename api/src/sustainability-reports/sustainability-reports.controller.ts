
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseIntPipe,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

import { SustainabilityReportsService } from './sustainability-reports.service';
import { CreateSustainabilityReportDto } from './dto/create-sustainability-report.dto';

import { JwtAuthGuard } from '../auth/jwt-auth.guard/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard/roles.guard';
import { Roles } from '../auth/roles.decorator/roles.decorator';

@ApiBearerAuth()
@Controller('sustainability-reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ESTATE_MANAGER', 'ADMIN')
export class SustainabilityReportsController {
  constructor(
    private readonly sustainabilityReportsService: SustainabilityReportsService,
  ) {}

  // Create a sustainability report
  @Post()
  create(
    @Req() request: { user: { id: number } },
    @Body() data: CreateSustainabilityReportDto,
  ) {
    return this.sustainabilityReportsService.create(
      request.user.id,
      data,
    );
  }

  // View all sustainability reports
  @Get()
  findAll() {
    return this.sustainabilityReportsService.findAll();
  }

  // View one sustainability report
  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.sustainabilityReportsService.findOne(id);
  }
}
