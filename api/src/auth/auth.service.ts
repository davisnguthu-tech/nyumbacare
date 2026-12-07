import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login(email: string, password: string) {
    // 1. Find the user by email.
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    // 2. Reject unknown email addresses.
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // 3. Compare the supplied password with the stored hash.
    const passwordMatches = await bcrypt.compare(
      password,
      user.passwordHash,
    );

    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // 4. Create the JWT payload.
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    // 5. Sign the JWT.
    const accessToken = await this.jwtService.signAsync(payload);

    // 6. Return the token and safe user information.
    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    };
  }
}