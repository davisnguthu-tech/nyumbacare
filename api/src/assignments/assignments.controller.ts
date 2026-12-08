
import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

import { AssignmentsService } from './assignments.service';

import { JwtAuthGuard } from '../auth/jwt-auth.guard/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard/roles.guard';
import { Roles } from '../auth/roles.decorator/roles.decorator';

@ApiBearerAuth()
@Controller('assignments')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ESTATE_MANAGER', 'ADMIN')
export class AssignmentsController {
  constructor(
    private readonly assignmentsService: AssignmentsService,
  ) {}

  // Retrieve all occupancy records
  @Get()
  findAll() {
    return this.assignmentsService.findAll();
  }

  // Retrieve occupancy history for a unit
  @Get('unit/:unitId')
  findByUnit(
    @Param('unitId', ParseIntPipe) unitId: number,
  ) {
    return this.assignmentsService.findByUnit(unitId);
  }

  // Register a new occupancy assignment
  @Post()
  create(
    @Body()
    data: {
      residentId: number;
      unitId: number;
      occupancyType: string;
      monthlyRent?: number;
      startDate?: string;
    },
  ) {
    return this.assignmentsService.create(data);
  }

  // End an occupancy assignment
  @Patch(':id/end')
  endAssignment(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.assignmentsService.endAssignment(id);
  }
}
