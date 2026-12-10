

import {
  Controller,
  Get,
  Post,
  Param,
  ParseIntPipe,
  Body,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

import { ResidentsService } from './residents.service';
import { CreateResidentDto } from './dto/create-resident.dto/create-resident.dto';

import { JwtAuthGuard } from '../auth/jwt-auth.guard/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard/roles.guard';
import { Roles } from '../auth/roles.decorator/roles.decorator';

@ApiBearerAuth()
@Controller('residents')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ResidentsController {
  constructor(
    private readonly residentsService: ResidentsService,
  ) {}

  // Retrieve the logged-in resident's own profile
  @Get('me')
  @Roles('RESIDENT')
  findMyProfile(
    @Req() request: { user: { id: number } },
  ) {
    return this.residentsService.findMyProfile(
      request.user.id,
    );
  }

  // Retrieve all residents
  @Get()
  @Roles('ESTATE_MANAGER', 'ADMIN')
  findAll() {
    return this.residentsService.findAll();
  }

  // Retrieve one resident by ID
  @Get(':id')
  @Roles('ESTATE_MANAGER', 'ADMIN')
  findOne(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.residentsService.findOne(id);
  }

  // Register a new resident
  @Post()
  @Roles('ESTATE_MANAGER', 'ADMIN')
  create(
    @Body() data: CreateResidentDto,
  ) {
    return this.residentsService.create(data);
  }
}
