
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { MaintenanceCategory } from '../../generated/prisma/client';

export class CreateMaintenanceRequestDto {
  @ApiProperty({
    description: 'Short title describing the maintenance issue',
    example: 'Leaking kitchen tap',
    maxLength: 120,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  title: string;

  @ApiProperty({
    description: 'Detailed explanation of the maintenance issue',
    example: 'The kitchen tap has been leaking continuously and needs repair.',
    minLength: 10,
    maxLength: 2000,
  })
  @IsString()
  @MinLength(10)
  @MaxLength(2000)
  description: string;

  @ApiProperty({
    description: 'Category of the maintenance issue',
    enum: MaintenanceCategory,
    example: MaintenanceCategory.PLUMBING,
  })
  @IsEnum(MaintenanceCategory)
  category: MaintenanceCategory;

  @ApiProperty({
    description: 'ID of the residential unit where maintenance is required',
    example: 2,
    minimum: 1,
    type: Number,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  unitId: number;
}
