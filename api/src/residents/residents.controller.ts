import {
  Controller,
  Get,
  Post,
  Param,
  ParseIntPipe,
  Body,
  UseGuards,
} from '@nestjs/common';

import { ResidentsService } from './residents.service';
import { CreateResidentDto } from './dto/create-resident.dto/create-resident.dto';

import { JwtAuthGuard } from '../auth/jwt-auth.guard/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard/roles.guard';
import { Roles } from '../auth/roles.decorator/roles.decorator';

@Controller('residents')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ESTATE_MANAGER', 'ADMIN')
export class ResidentsController {
  constructor(
    private readonly residentsService: ResidentsService,
  ) {}

  // Retrieve all residents
  @Get()
  findAll() {
    return this.residentsService.findAll();
  }

  // Retrieve one resident by ID
  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.residentsService.findOne(id);
  }

  // Register a new resident
  @Post()
  create(
    @Body() data: CreateResidentDto,
  ) {
    return this.residentsService.create(data);
  }
}