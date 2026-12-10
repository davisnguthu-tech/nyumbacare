
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
  Matches,
} from 'class-validator';

import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';

export class CreateResidentDto {
  @ApiProperty({
    description: 'Resident full name',
    example: 'Brian Otieno Odhiambo',
  })
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({
    description: 'Resident phone number in Kenyan international format',
    example: '+254712345678',
  })
  @IsString()
  @Matches(/^\+254[17]\d{8}$/, {
    message: 'Phone number must be in Kenyan format, e.g. +254712345678',
  })
  phone: string;

  @ApiPropertyOptional({
    description: 'Email address, required when creating a portal account',
    example: 'brian@example.com',
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({
    description: 'Password, required when creating a portal account',
    example: 'Resident@123',
    minLength: 8,
  })
  @IsOptional()
  @IsString()
  @MinLength(8)
  password?: string;
}
