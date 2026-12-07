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
import { MaintenanceCategory } from '../../generated/prisma/client';

export class CreateMaintenanceRequestDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  title: string;

  @IsString()
  @MinLength(10)
  @MaxLength(2000)
  description: string;

  @IsEnum(MaintenanceCategory)
  category: MaintenanceCategory;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  unitId: number;
}