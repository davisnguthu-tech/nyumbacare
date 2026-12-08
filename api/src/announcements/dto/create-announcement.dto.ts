
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateAnnouncementDto {
  @ApiProperty({
    description: 'Short title of the estate announcement',
    example: 'Scheduled Water Supply Interruption',
    minLength: 5,
    maxLength: 150,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(150)
  title: string;

  @ApiProperty({
    description: 'Full announcement message for estate residents',
    example: 'Water supply will be temporarily interrupted on Tuesday from 9:00 AM to 1:00 PM due to scheduled maintenance.',
    minLength: 10,
    maxLength: 5000,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(5000)
  content: string;

  @ApiPropertyOptional({
    description: 'Whether the announcement should be published immediately',
    example: true,
    type: Boolean,
  })
  @IsOptional()
  @IsBoolean()
  published?: boolean;

  @ApiProperty({
    description: 'ID of the estate to which the announcement belongs',
    example: 1,
    minimum: 1,
    type: Number,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  estateId: number;
}
