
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

import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';

import { JwtAuthGuard } from '../auth/jwt-auth.guard/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard/roles.guard';
import { Roles } from '../auth/roles.decorator/roles.decorator';

import { BookingStatus } from '../generated/prisma/client';

@ApiBearerAuth()
@Controller('bookings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BookingsController {
  constructor(
    private readonly bookingsService: BookingsService,
  ) {}

  // Create a booking request
  @Post()
  @Roles('RESIDENT')
  create(
    @Req() request: { user: { id: number } },
    @Body() data: CreateBookingDto,
  ) {
    return this.bookingsService.create(request.user.id, data);
  }

  // List bookings
  @Get()
  @Roles('RESIDENT', 'ESTATE_MANAGER', 'ADMIN')
  findAll(
    @Req()
    request: {
      user: {
        id: number;
        role: string;
      };
    },
  ) {
    return this.bookingsService.findAll(
      request.user.id,
      request.user.role,
    );
  }

  // View one booking
  @Get(':id')
  @Roles('RESIDENT', 'ESTATE_MANAGER', 'ADMIN')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req()
    request: {
      user: {
        id: number;
        role: string;
      };
    },
  ) {
    return this.bookingsService.findOne(
      id,
      request.user.id,
      request.user.role,
    );
  }

  // Approve or reject a booking
  @Patch(':id/review')
  @Roles('ESTATE_MANAGER', 'ADMIN')
  review(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: { user: { id: number } },
    @Body('status') status: BookingStatus,
  ) {
    return this.bookingsService.review(
      id,
      request.user.id,
      status,
    );
  }

  // Cancel a booking
  @Patch(':id/cancel')
  @Roles('RESIDENT')
  cancel(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: { user: { id: number } },
  ) {
    return this.bookingsService.cancel(
      id,
      request.user.id,
    );
  }
}
