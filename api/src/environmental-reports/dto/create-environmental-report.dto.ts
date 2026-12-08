
import {
  IsEnum,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';
import { EnvironmentalCategory } from '../../generated/prisma/client';

export class CreateEnvironmentalReportDto {
  @ApiProperty({
    description: 'Short title describing the environmental concern',
    example: 'Waste accumulation near Block A',
    minLength: 5,
    maxLength: 120,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(120)
  title: string;

  @ApiProperty({
    description: 'Detailed description of the environmental concern',
    example: 'Uncollected waste has accumulated near Block A, creating an unpleasant environment for residents.',
    minLength: 10,
    maxLength: 2000,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(2000)
  description: string;

  @ApiProperty({
    description: 'Category of the environmental report',
    enum: EnvironmentalCategory,
  })
  @IsEnum(EnvironmentalCategory)
  category: EnvironmentalCategory;

  @ApiProperty({
    description: 'Specific location within the estate where the issue was observed',
    example: 'Near Block A entrance, Mwangaza Court',
    minLength: 3,
    maxLength: 200,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(200)
  location: string;
}
