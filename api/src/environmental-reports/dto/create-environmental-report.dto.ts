import {
  IsEnum,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

import { EnvironmentalCategory } from '../../generated/prisma/client';

export class CreateEnvironmentalReportDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(120)
  title: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(2000)
  description: string;

  @IsEnum(EnvironmentalCategory)
  category: EnvironmentalCategory;

  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(200)
  location: string;
}