
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

import { FacilitiesService } from './facilities.service';
import { CreateFacilityDto } from './dto/create-facility.dto';

import { JwtAuthGuard } from '../auth/jwt-auth.guard/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard/roles.guard';
import { Roles } from '../auth/roles.decorator/roles.decorator';

@ApiBearerAuth()
@Controller('facilities')
@UseGuards(JwtAuthGuard, RolesGuard)
export class FacilitiesController {
  constructor(
    private readonly facilitiesService: FacilitiesService,
  ) {}

  // List all shared facilities
  @Get()
  @Roles('RESIDENT', 'ESTATE_MANAGER', 'TECHNICIAN', 'ADMIN')
  findAll() {
    return this.facilitiesService.findAll();
  }

  // View one shared facility
  @Get(':id')
  @Roles('RESIDENT', 'ESTATE_MANAGER', 'TECHNICIAN', 'ADMIN')
  findOne(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.facilitiesService.findOne(id);
  }

  // Create a facility (management only)
  @Post()
  @Roles('ESTATE_MANAGER', 'ADMIN')
  create(
    @Body() data: CreateFacilityDto,
  ) {
    return this.facilitiesService.create(data);
  }
}
