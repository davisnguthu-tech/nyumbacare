import { ConfigService } from '@nestjs/config';

import { JwtStrategy } from './jwt.strategy';

describe('JwtStrategy', () => {
  let jwtStrategy: JwtStrategy;

  const mockConfigService = {
    getOrThrow: jest.fn().mockReturnValue('test-jwt-secret'),
  };

  beforeEach(() => {
    jest.clearAllMocks();

    jwtStrategy = new JwtStrategy(
      mockConfigService as unknown as ConfigService,
    );
  });

  it('should be defined', () => {
    expect(jwtStrategy).toBeDefined();
  });

  it('should return the authenticated user details from the JWT payload', async () => {
    const payload = {
      sub: 1,
      email: 'wanjiku.kamau@mwangazacourt.test',
      role: 'RESIDENT',
    };

    const result = await jwtStrategy.validate(payload);

    expect(result).toEqual({
      id: 1,
      email: 'wanjiku.kamau@mwangazacourt.test',
      role: 'RESIDENT',
    });
  });

  it('should retrieve the JWT secret from ConfigService', () => {
    expect(mockConfigService.getOrThrow).toHaveBeenCalledWith(
      'JWT_SECRET',
    );
  });
});