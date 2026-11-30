import { create } from 'zustand';
import { User } from '../types';

interface AuthState {
  token: string | null;
  user: User | null;
  setAuth: (token: string, user: User) => void;
  logout: () => void;
  isAdmin: () => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => {
  const savedToken = localStorage.getItem('atour_token');
  const savedUser = localStorage.getItem('atour_user');

  return {
    token: savedToken || null,
    user: savedUser ? JSON.parse(savedUser) : null,

    setAuth: (token, user) => {
      localStorage.setItem('atour_token', token);
      localStorage.setItem('atour_user', JSON.stringify(user));
      set({ token, user });
    },

    logout: () => {
      localStorage.removeItem('atour_token');
      localStorage.removeItem('atour_user');
      set({ token: null, user: null });
    },

    isAdmin: () => get().user?.role === 'Admin',
  };
});
