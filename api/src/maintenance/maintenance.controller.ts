
import {
  Body,
  Controller,
  Get,
  Post,
  Param,
  ParseIntPipe,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

import { MaintenanceService } from './maintenance.service';
import { CreateMaintenanceRequestDto } from './dto/create-maintenance-request.dto';

import { JwtAuthGuard } from '../auth/jwt-auth.guard/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard/roles.guard';
import { Roles } from '../auth/roles.decorator/roles.decorator';

@ApiBearerAuth()
@Controller('maintenance')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MaintenanceController {
  constructor(
    private readonly maintenanceService: MaintenanceService,
  ) {}

  // Residents submit maintenance requests
  @Post()
  @Roles('RESIDENT')
  create(
    @Req() request: { user: { id: number } },
    @Body() data: CreateMaintenanceRequestDto,
  ) {
    return this.maintenanceService.create(
      request.user.id,
      data,
    );
  }

  // Residents retrieve only their own maintenance requests
  @Get('my-requests')
  @Roles('RESIDENT')
  findMyRequests(
    @Req() request: { user: { id: number } },
  ) {
    return this.maintenanceService.findMyRequests(
      request.user.id,
    );
  }

  // Managers, administrators and technicians view all requests
  @Get()
  @Roles('ESTATE_MANAGER', 'ADMIN', 'TECHNICIAN')
  findAll() {
    return this.maintenanceService.findAll();
  }

  // Managers, administrators and technicians view an individual request
  @Get(':id')
  @Roles('ESTATE_MANAGER', 'ADMIN', 'TECHNICIAN')
  findOne(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.maintenanceService.findOne(id);
  }
}
