
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

import { BuildingsService } from './buildings.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard/roles.guard';
import { Roles } from '../auth/roles.decorator/roles.decorator';

@ApiBearerAuth()
@Controller('buildings')
@UseGuards(JwtAuthGuard)
export class BuildingsController {
  constructor(
    private readonly buildingsService: BuildingsService,
  ) {}

  // List all buildings
  @Get()
  findAll() {
    return this.buildingsService.findAll();
  }

  // Get one building
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.buildingsService.findOne(id);
  }

  // Create a building (estate managers and admins only)
  @UseGuards(RolesGuard)
  @Roles('ESTATE_MANAGER', 'ADMIN')
  @Post()
  create(
    @Body()
    data: {
      name: string;
      code: string;
      floors: number;
      estateId: number;
    },
  ) {
    return this.buildingsService.create(data);
  }

  // Update a building (estate managers and admins only)
  @UseGuards(RolesGuard)
  @Roles('ESTATE_MANAGER', 'ADMIN')
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body()
    data: {
      name?: string;
      code?: string;
      floors?: number;
    },
  ) {
    return this.buildingsService.update(id, data);
  }

  // Delete a building (estate managers and admins only)
  @UseGuards(RolesGuard)
  @Roles('ESTATE_MANAGER', 'ADMIN')
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.buildingsService.remove(id);
  }
}
