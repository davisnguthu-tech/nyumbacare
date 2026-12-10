
import {
  Controller,
  Get,
  Post,
  Body,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard/jwt-auth.guard';
import { Roles } from './roles.decorator/roles.decorator';
import { RolesGuard } from './roles.guard/roles.guard';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
  ) {}

  // Public user login
  @Post('login')
  async login(
    @Body('email') email: string,
    @Body('password') password: string,
  ) {
    return this.authService.login(email, password);
  }

  // Protected profile endpoint
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(
    @Req()
    request: {
      user: {
        id: number;
        email: string;
        role: string;
      };
    },
  ) {
    return request.user;
  }

  // Retrieve technicians for work-order assignments
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ESTATE_MANAGER', 'ADMIN')
  @Get('technicians')
  findTechnicians() {
    return this.authService.findTechnicians();
  }

  // Estate manager and administrator test endpoint
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ESTATE_MANAGER', 'ADMIN')
  @Get('manager-test')
  managerTest() {
    return {
      message: 'Access granted to estate management.',
    };
  }
}
