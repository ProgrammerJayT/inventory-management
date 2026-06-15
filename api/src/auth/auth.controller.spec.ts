import { Test, TestingModule } from '@nestjs/testing';

jest.mock('../prisma/prisma.service', () => ({
  PrismaService: jest.fn(),
}));

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: Partial<AuthService>;

  beforeEach(async () => {
    authService = {
      register: jest.fn().mockResolvedValue({
        accessToken: 'token',
        user: { id: 'u1', email: 'test@test.com', role: 'ADMIN' },
      }),
      login: jest.fn().mockResolvedValue({
        accessToken: 'token',
        user: { id: 'u1', email: 'test@test.com', role: 'ADMIN' },
      }),
      getProfile: jest.fn().mockResolvedValue({
        id: 'u1',
        email: 'test@test.com',
        firstName: 'Test',
        lastName: 'User',
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: authService }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('register', () => {
    it('should call authService.register and return result', async () => {
      const dto = {
        email: 'test@test.com',
        password: 'Pass123',
        firstName: 'Test',
        lastName: 'User',
        roleId: 'ADMIN',
      };

      const result = await controller.register(dto);

      expect(authService.register).toHaveBeenCalledWith(dto);
      expect(result.accessToken).toBe('token');
    });
  });

  describe('login', () => {
    it('should call authService.login and return result', async () => {
      const dto = { email: 'test@test.com', password: 'Pass123' };

      const result = await controller.login(dto);

      expect(authService.login).toHaveBeenCalledWith(dto);
      expect(result.accessToken).toBe('token');
    });
  });

  describe('getProfile', () => {
    it('should return user profile', async () => {
      const result = await controller.getProfile('u1');

      expect(authService.getProfile).toHaveBeenCalledWith('u1');
      expect(result.email).toBe('test@test.com');
    });
  });
});
