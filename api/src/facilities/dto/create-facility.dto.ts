
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateFacilityDto {
  @ApiProperty({
    description: 'Name of the shared residential estate facility',
    example: 'Communal Hall',
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiPropertyOptional({
    description: 'Description of the facility and its intended use',
    example: 'A shared hall available for residents meetings and community events.',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @ApiPropertyOptional({
    description: 'Whether residents must make an approved booking before using the facility',
    example: true,
    type: Boolean,
  })
  @IsOptional()
  @IsBoolean()
  requiresBooking?: boolean;

  @ApiProperty({
    description: 'ID of the estate to which the facility belongs',
    example: 1,
    minimum: 1,
    type: Number,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  estateId: number;
}
