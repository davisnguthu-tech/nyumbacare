
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

import { UnitsService } from './units.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard/roles.guard';
import { Roles } from '../auth/roles.decorator/roles.decorator';

@ApiBearerAuth()
@Controller('units')
@UseGuards(JwtAuthGuard)
export class UnitsController {
  constructor(
    private readonly unitsService: UnitsService,
  ) {}

  // List all residential units with optional filters
  @Get()
  findAll(
    @Query('buildingId') buildingId?: string,
    @Query('unitType') unitType?: string,
    @Query('status') status?: string,
  ) {
    return this.unitsService.findAll({
      buildingId: buildingId ? Number(buildingId) : undefined,
      unitType,
      status,
    });
  }

  // Get one residential unit
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.unitsService.findOne(id);
  }

  // Create a unit (estate managers and admins only)
  @UseGuards(RolesGuard)
  @Roles('ESTATE_MANAGER', 'ADMIN')
  @Post()
  create(
    @Body()
    data: {
      unitNumber: string;
      floorNumber: number;
      unitType: string;
      monthlyServiceCharge: number;
      buildingId: number;
    },
  ) {
    return this.unitsService.create({
      ...data,
      unitType: data.unitType as any,
    });
  }

  // Update a unit (estate managers and admins only)
  @UseGuards(RolesGuard)
  @Roles('ESTATE_MANAGER', 'ADMIN')
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body()
    data: {
      unitNumber?: string;
      floorNumber?: number;
      unitType?: string;
      status?: string;
      monthlyServiceCharge?: number;
    },
  ) {
    return this.unitsService.update(id, {
      ...data,
      unitType: data.unitType as any,
      status: data.status as any,
    });
  }

  // Delete a unit (estate managers and admins only)
  @UseGuards(RolesGuard)
  @Roles('ESTATE_MANAGER', 'ADMIN')
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.unitsService.remove(id);
  }
}
