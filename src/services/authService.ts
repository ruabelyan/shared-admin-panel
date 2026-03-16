import { api, ApiResponse } from './api';

// ── Auth API models ──────────────────────────────────────────

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponseData {
  accessToken: string;
  refreshToken: string;
  userId: string;
  email: string;
  role: string;
  image: string;
  expireAt: string;
  name: string;
  surname: string;
}

// ── Local-storage helpers ────────────────────────────────────

const AUTH_KEYS = ['accessToken', 'refreshToken', 'userId', 'email', 'role', 'userName', 'userSurname', 'userImage'] as const;

export const saveAuthToStorage = (data: LoginResponseData) => {
  localStorage.setItem('accessToken', data.accessToken);
  localStorage.setItem('refreshToken', data.refreshToken);
  localStorage.setItem('userId', data.userId);
  localStorage.setItem('email', data.email);
  localStorage.setItem('role', data.role || '');
  localStorage.setItem('userName', data.name || '');
  localStorage.setItem('userSurname', data.surname || '');
  localStorage.setItem('userImage', data.image || '');
};

export const clearAuthStorage = () => {
  AUTH_KEYS.forEach(key => localStorage.removeItem(key));
};

export const getStoredToken = () => localStorage.getItem('accessToken');

export const getStoredAuth = () => {
  const accessToken = localStorage.getItem('accessToken');
  if (!accessToken) return null;
  return {
    accessToken,
    refreshToken: localStorage.getItem('refreshToken'),
    userId: localStorage.getItem('userId'),
    email: localStorage.getItem('email'),
    role: localStorage.getItem('role'),
    name: localStorage.getItem('userName'),
    surname: localStorage.getItem('userSurname'),
    image: localStorage.getItem('userImage'),
  };
};

// ── Service ──────────────────────────────────────────────────

export const authService = {
  async login(credentials: LoginRequest) {
    return api.post<ApiResponse<LoginResponseData>>('/Auth/login', credentials);
  },
};
