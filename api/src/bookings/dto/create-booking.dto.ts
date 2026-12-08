
import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreateBookingDto {
  @ApiProperty({
    description: 'ID of the facility being booked',
    example: 1,
    minimum: 1,
    type: Number,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  facilityId: number;

  @ApiProperty({
    description: 'Date of the facility booking in ISO 8601 date format',
    example: '2026-12-15',
    format: 'date',
  })
  @IsDateString()
  bookingDate: string;

  @ApiProperty({
    description: 'Booking start date and time in ISO 8601 format',
    example: '2026-12-15T10:00:00.000Z',
    format: 'date-time',
  })
  @IsDateString()
  startTime: string;

  @ApiProperty({
    description: 'Booking end date and time in ISO 8601 format',
    example: '2026-12-15T12:00:00.000Z',
    format: 'date-time',
  })
  @IsDateString()
  endTime: string;

  @ApiProperty({
    description: 'Purpose of the facility booking',
    example: 'Residents association meeting',
    minLength: 5,
    maxLength: 500,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(500)
  purpose: string;

  @ApiProperty({
    description: 'Number of people expected to attend',
    example: 20,
    minimum: 1,
    type: Number,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  attendees: number;
}
