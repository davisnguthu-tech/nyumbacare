
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
  MaxLength,
} from 'class-validator';

import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AssignWorkOrderDto {
  @ApiProperty({
    description: 'ID of the maintenance request to assign',
    example: 1,
    minimum: 1,
    type: Number,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  maintenanceRequestId: number;

  @ApiProperty({
    description: 'ID of the technician who will handle the work order',
    example: 5,
    minimum: 1,
    type: Number,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  technicianId: number;

  @ApiPropertyOptional({
    description: 'Additional instructions or notes for the technician',
    example: 'Please inspect the kitchen tap and replace the worn washer.',
    maxLength: 1000,
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  notes?: string;
}
