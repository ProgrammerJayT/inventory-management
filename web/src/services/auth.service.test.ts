import { describe, it, expect, vi, beforeEach } from 'vitest';
import { authService } from './auth.service';
import api from './api';

vi.mock('./api', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
  },
}));

const mockLocalStorage = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => { store[key] = value; }),
    removeItem: vi.fn((key: string) => { delete store[key]; }),
    clear: vi.fn(() => { store = {}; }),
  };
})();

Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });

describe('authService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockLocalStorage.clear();
  });

  describe('login', () => {
    it('should call /auth/login and store token + user', async () => {
      const mockResponse = {
        data: {
          accessToken: 'test-token',
          user: { id: 'u1', email: 'test@test.com', role: 'ADMIN' },
        },
      };
      vi.mocked(api.post).mockResolvedValue(mockResponse);

      const result = await authService.login({ email: 'test@test.com', password: 'pass' });

      expect(api.post).toHaveBeenCalledWith('/auth/login', { email: 'test@test.com', password: 'pass' });
      expect(mockLocalStorage.setItem).toHaveBeenCalledWith('ims_token', 'test-token');
      expect(result.accessToken).toBe('test-token');
    });
  });

  describe('register', () => {
    it('should call /auth/register and store token + user', async () => {
      const mockResponse = {
        data: {
          accessToken: 'new-token',
          user: { id: 'u2', email: 'new@test.com', role: 'MANAGER' },
        },
      };
      vi.mocked(api.post).mockResolvedValue(mockResponse);

      const result = await authService.register({
        email: 'new@test.com',
        password: 'pass',
        firstName: 'New',
        lastName: 'User',
        roleId: 'MANAGER',
      } as any);

      expect(api.post).toHaveBeenCalledWith('/auth/register', expect.objectContaining({ email: 'new@test.com' }));
      expect(result.accessToken).toBe('new-token');
    });
  });

  describe('getProfile', () => {
    it('should call /auth/profile', async () => {
      const mockUser = { id: 'u1', email: 'test@test.com', firstName: 'Test' };
      vi.mocked(api.get).mockResolvedValue({ data: mockUser });

      const result = await authService.getProfile();

      expect(api.get).toHaveBeenCalledWith('/auth/profile');
      expect(result.id).toBe('u1');
    });
  });

  describe('isAuthenticated', () => {
    it('should return true when token exists', () => {
      mockLocalStorage.getItem.mockReturnValue('some-token');
      expect(authService.isAuthenticated()).toBe(true);
    });

    it('should return false when no token', () => {
      mockLocalStorage.getItem.mockReturnValue(null as any);
      expect(authService.isAuthenticated()).toBe(false);
    });
  });

  describe('getUser', () => {
    it('should parse stored user JSON', () => {
      const user = { id: 'u1', email: 'test@test.com', role: 'ADMIN' };
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(user));

      expect(authService.getUser()).toEqual(user);
    });

    it('should return null when no user stored', () => {
      mockLocalStorage.getItem.mockReturnValue(null as any);
      expect(authService.getUser()).toBeNull();
    });
  });
});
