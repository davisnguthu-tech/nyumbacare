import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { RolesGuard } from './roles.guard';
import { ROLES_KEY } from '../roles.decorator/roles.decorator';

describe('RolesGuard', () => {
  let rolesGuard: RolesGuard;
  let reflector: Reflector;

  const mockReflector = {
    getAllAndOverride: jest.fn(),
  };

  const mockExecutionContext = {
    getHandler: jest.fn(),
    getClass: jest.fn(),
    switchToHttp: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();

    reflector = mockReflector as unknown as Reflector;

    rolesGuard = new RolesGuard(reflector);
  });

  it('should allow access when no roles are required', () => {
    mockReflector.getAllAndOverride.mockReturnValue([]);

    const result = rolesGuard.canActivate(
      mockExecutionContext as unknown as ExecutionContext,
    );

    expect(result).toBe(true);
  });

  it('should reject access when no authenticated user exists', () => {
    mockReflector.getAllAndOverride.mockReturnValue([
      'ESTATE_MANAGER',
    ]);

    mockExecutionContext.switchToHttp.mockReturnValue({
      getRequest: () => ({
        user: undefined,
      }),
    });

    const result = rolesGuard.canActivate(
      mockExecutionContext as unknown as ExecutionContext,
    );

    expect(result).toBe(false);
  });

  it('should allow an estate manager to access a manager-only route', () => {
    mockReflector.getAllAndOverride.mockReturnValue([
      'ESTATE_MANAGER',
    ]);

    mockExecutionContext.switchToHttp.mockReturnValue({
      getRequest: () => ({
        user: {
          id: 1,
          role: 'ESTATE_MANAGER',
        },
      }),
    });

    const result = rolesGuard.canActivate(
      mockExecutionContext as unknown as ExecutionContext,
    );

    expect(result).toBe(true);
  });

  it('should reject a resident from accessing a manager-only route', () => {
    mockReflector.getAllAndOverride.mockReturnValue([
      'ESTATE_MANAGER',
    ]);

    mockExecutionContext.switchToHttp.mockReturnValue({
      getRequest: () => ({
        user: {
          id: 2,
          role: 'RESIDENT',
        },
      }),
    });

    const result = rolesGuard.canActivate(
      mockExecutionContext as unknown as ExecutionContext,
    );

    expect(result).toBe(false);
  });

  it('should allow an administrator when multiple roles are permitted', () => {
    mockReflector.getAllAndOverride.mockReturnValue([
      'ESTATE_MANAGER',
      'ADMIN',
    ]);

    mockExecutionContext.switchToHttp.mockReturnValue({
      getRequest: () => ({
        user: {
          id: 3,
          role: 'ADMIN',
        },
      }),
    });

    const result = rolesGuard.canActivate(
      mockExecutionContext as unknown as ExecutionContext,
    );

    expect(result).toBe(true);
  });
});