import api from './api';
import type { LoginRequest, RegisterRequest, AuthResponse, User } from '../types';

export const authService = {
  async login(data: LoginRequest): Promise<AuthResponse> {
    const res = await api.post<AuthResponse>('/auth/login', data);
    localStorage.setItem('ims_token', res.data.accessToken);
    localStorage.setItem('ims_user', JSON.stringify(res.data.user));
    return res.data;
  },

  async register(data: RegisterRequest): Promise<AuthResponse> {
    const res = await api.post<AuthResponse>('/auth/register', data);
    localStorage.setItem('ims_token', res.data.accessToken);
    localStorage.setItem('ims_user', JSON.stringify(res.data.user));
    return res.data;
  },

  async getProfile(): Promise<User> {
    const res = await api.get<User>('/auth/profile');
    return res.data;
  },

  logout() {
    localStorage.removeItem('ims_token');
    localStorage.removeItem('ims_user');
    window.location.href = '/login';
  },

  getToken(): string | null {
    return localStorage.getItem('ims_token');
  },

  getUser(): AuthResponse['user'] | null {
    const raw = localStorage.getItem('ims_user');
    return raw ? JSON.parse(raw) : null;
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem('ims_token');
  },
};
