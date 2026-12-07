import {
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

import { Type } from 'class-transformer';

import { SustainabilityCategory } from '../../generated/prisma/client';

export class CreateSustainabilityReportDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(150)
  title: string;

  @IsEnum(SustainabilityCategory)
  category: SustainabilityCategory;

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(3000)
  description: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  quantity?: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  measurementUnit?: string;

  @IsDateString()
  reportingPeriodStart: string;

  @IsDateString()
  reportingPeriodEnd: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  actionsTaken?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  recommendations?: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  estateId: number;
}