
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

import { OwnershipsService } from './ownerships.service';

import { JwtAuthGuard } from '../auth/jwt-auth.guard/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard/roles.guard';
import { Roles } from '../auth/roles.decorator/roles.decorator';

@ApiBearerAuth()
@Controller('ownerships')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ESTATE_MANAGER', 'ADMIN')
export class OwnershipsController {
  constructor(
    private readonly ownershipsService: OwnershipsService,
  ) {}

  // Retrieve all ownership records
  @Get()
  findAll() {
    return this.ownershipsService.findAll();
  }

  // Retrieve ownership history for a unit
  @Get('unit/:unitId')
  findByUnit(
    @Param('unitId', ParseIntPipe) unitId: number,
  ) {
    return this.ownershipsService.findByUnit(unitId);
  }

  // Register a new unit owner
  @Post()
  create(
    @Body()
    data: {
      residentId: number;
      unitId: number;
      startDate?: string;
    },
  ) {
    return this.ownershipsService.create(data);
  }

  // Transfer a unit to a new owner
  @Post(':id/transfer')
  transferOwnership(
    @Param('id', ParseIntPipe) id: number,
    @Body()
    data: {
      residentId: number;
      startDate?: string;
    },
  ) {
    return this.ownershipsService.transferOwnership(id, data);
  }

  // End an ownership record
  @Patch(':id/end')
  endOwnership(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.ownershipsService.endOwnership(id);
  }
}
