import { create } from 'zustand';
import * as authApi from '@/services/api/auth';

interface User {
  id: number;
  email: string;
}

interface AuthState {
  user: User | null;
  loading: boolean;
  checkAuth: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, code: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,

  checkAuth: async () => {
    try {
      const { data } = await authApi.getMe();
      set({ user: data.user, loading: false });
    } catch {
      set({ user: null, loading: false });
    }
  },

  login: async (email, password) => {
    const { data } = await authApi.login(email, password);
    set({ user: data.user });
  },

  register: async (email, password, code) => {
    await authApi.register(email, password, code);
  },

  logout: async () => {
    await authApi.logout();
    set({ user: null });
  },
}));
