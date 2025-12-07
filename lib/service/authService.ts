import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: `${API_BASE_URL}/auth`,
  headers: {
    'Content-Type': 'application/json',
  },
});

console.log('[AuthService] Initialized with route:', `${API_BASE_URL}/auth`);

export const signup = async (name: string, email: string, password: string) => {
  console.log('[AuthService] POST /signup');
  return api.post('/signup', { name, email, password });
};

export const login = async (email: string, password: string) => {
  console.log('[AuthService] POST /login');
  return api.post('/login', { email, password });
};

export const refresh = async (refreshToken: string) => {
  console.log('[AuthService] POST /refresh');
  return api.post('/refresh', { refreshToken });
};

export const logout = async () => {
  console.log('[AuthService] POST /logout');
  return api.post('/logout');
};

export const getMe = async () => {
  console.log('[AuthService] GET /me');
  return api.get('/me');
};
