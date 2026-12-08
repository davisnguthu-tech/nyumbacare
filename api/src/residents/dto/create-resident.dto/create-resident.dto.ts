
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MinLength,
  Matches,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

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

  @ApiProperty({
    description: 'Resident email address',
    example: 'brian@example.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'Account password (minimum 8 characters)',
    example: 'Resident@123',
    minLength: 8,
  })
  @IsString()
  @MinLength(8)
  password: string;
}
