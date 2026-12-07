import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
  MaxLength,
} from 'class-validator';

import { Type } from 'class-transformer';

export class AssignWorkOrderDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  maintenanceRequestId: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  technicianId: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  notes?: string;
}