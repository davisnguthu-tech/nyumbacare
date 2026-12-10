
import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  ParseIntPipe,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

import { WorkOrdersService } from './work-orders.service';
import { AssignWorkOrderDto } from './dto/assign-work-order.dto';
import { CompleteWorkOrderDto } from './dto/complete-work-order.dto';

import { JwtAuthGuard } from '../auth/jwt-auth.guard/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard/roles.guard';
import { Roles } from '../auth/roles.decorator/roles.decorator';

@ApiBearerAuth()
@Controller('work-orders')
@UseGuards(JwtAuthGuard, RolesGuard)
export class WorkOrdersController {
  constructor(
    private readonly workOrdersService: WorkOrdersService,
  ) {}

  // Assign a work order
  @Post()
  @Roles('ESTATE_MANAGER', 'ADMIN')
  assign(@Body() data: AssignWorkOrderDto) {
    return this.workOrdersService.assign(data);
  }

  // Managers and admins view all work orders.
  // Technicians view only their assigned work orders.
  @Get()
  @Roles('ESTATE_MANAGER', 'ADMIN', 'TECHNICIAN')
  findAll(
    @Req() request: { user: { id: number; role: string } },
  ) {
    return this.workOrdersService.findAll(
      request.user.id,
      request.user.role,
    );
  }

  // View one work order with technician ownership checks.
  @Get(':id')
  @Roles('ESTATE_MANAGER', 'ADMIN', 'TECHNICIAN')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: { user: { id: number; role: string } },
  ) {
    return this.workOrdersService.findOne(
      id,
      request.user.id,
      request.user.role,
    );
  }

  // Start a work order
  @Patch(':id/start')
  @Roles('TECHNICIAN')
  start(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: { user: { id: number } },
  ) {
    return this.workOrdersService.start(
      id,
      request.user.id,
    );
  }

  // Complete a work order
  @Patch(':id/complete')
  @Roles('TECHNICIAN')
  complete(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: { user: { id: number } },
    @Body() data: CompleteWorkOrderDto,
  ) {
    return this.workOrdersService.complete(
      id,
      request.user.id,
      data,
    );
  }
}
