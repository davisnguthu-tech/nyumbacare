
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

import {
  IsBoolean,
  IsOptional,
  IsString,
  IsNotEmpty,
  MinLength,
  MaxLength,
} from 'class-validator';

import { AnnouncementsService } from './announcements.service';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';

import { JwtAuthGuard } from '../auth/jwt-auth.guard/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard/roles.guard';
import { Roles } from '../auth/roles.decorator/roles.decorator';

class UpdateAnnouncementDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(150)
  title?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(5000)
  content?: string;

  @IsOptional()
  @IsBoolean()
  published?: boolean;
}

@ApiBearerAuth()
@Controller('announcements')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AnnouncementsController {
  constructor(
    private readonly announcementsService: AnnouncementsService,
  ) {}

  // Residents and managers can view published announcements
  @Get()
  @Roles('RESIDENT', 'ESTATE_MANAGER', 'ADMIN')
  findAll() {
    return this.announcementsService.findPublished();
  }

  // Managers can view all announcements, including drafts
  @Get('management/all')
  @Roles('ESTATE_MANAGER', 'ADMIN')
  findAllForManagement() {
    return this.announcementsService.findAll();
  }

  // View one published announcement
  @Get(':id')
  @Roles('RESIDENT', 'ESTATE_MANAGER', 'ADMIN')
  findOne(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.announcementsService.findOne(id, false);
  }

  // Create an announcement
  @Post()
  @Roles('ESTATE_MANAGER', 'ADMIN')
  create(
    @Req() request: { user: { id: number } },
    @Body() data: CreateAnnouncementDto,
  ) {
    return this.announcementsService.create(
      request.user.id,
      data,
    );
  }

  // Update an announcement
  @Patch(':id')
  @Roles('ESTATE_MANAGER', 'ADMIN')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdateAnnouncementDto,
  ) {
    return this.announcementsService.update(id, data);
  }

  // Delete an announcement
  @Delete(':id')
  @Roles('ESTATE_MANAGER', 'ADMIN')
  remove(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.announcementsService.remove(id);
  }
}
