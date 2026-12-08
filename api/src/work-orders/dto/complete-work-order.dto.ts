
import {
  IsOptional,
  IsString,
  IsNotEmpty,
  MaxLength,
} from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';

export class CompleteWorkOrderDto {
  @ApiPropertyOptional({
    description: 'Notes describing the work completed or the resolution',
    example: 'Replaced the worn washer. The kitchen tap leak has been resolved.',
    maxLength: 1000,
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  notes?: string;
}
