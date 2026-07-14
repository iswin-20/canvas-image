import axios from 'axios';

const api = axios.create({ baseURL: '/api/auth', withCredentials: true });

export async function sendCode(email: string, type: 'register' | 'forgot') {
  return api.post('/send-code', { email, type });
}

export async function register(email: string, password: string, code: string) {
  return api.post('/register', { email, password, code });
}

export async function login(email: string, password: string) {
  return api.post('/login', { email, password });
}

export async function getMe() {
  return api.get('/me');
}

export async function logout() {
  return api.post('/logout');
}

export async function forgotPassword(email: string) {
  return api.post('/forgot-password', { email });
}

export async function resetPassword(email: string, code: string, password: string) {
  return api.post('/reset-password', { email, code, password });
}
