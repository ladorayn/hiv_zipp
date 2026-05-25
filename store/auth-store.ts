import { create } from 'zustand';
import { User } from '@/types/auth';
import { storage } from '@/lib/storage';
import { userApi } from '@/api/user';
import { isAuthError } from '@/lib/error-handler';
import { queryClient } from '@/lib/query-client';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setAuth: (user: User, token: string) => Promise<void>;
  clearAuth: () => Promise<void>;
  initAuth: () => Promise<void>;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,

  setAuth: async (user: User, token: string) => {
    await storage.setToken(token);
    await storage.setUser(JSON.stringify(user));
    set({ user, token, isAuthenticated: true, isLoading: false });
  },

  clearAuth: async () => {
    await storage.clearAuth();
    queryClient.clear();
    set({ user: null, token: null, isAuthenticated: false, isLoading: false });
  },

  initAuth: async () => {
    set({ isLoading: true });

    try {
      const token = await storage.getToken();

      if (!token) {
        set({ user: null, token: null, isAuthenticated: false, isLoading: false });
        return;
      }

      try {
        const profile = await userApi.getProfile();
        await storage.setUser(JSON.stringify(profile));
        set({ user: profile, token, isAuthenticated: true, isLoading: false });
      } catch (error) {
        if (isAuthError(error)) {
          await storage.clearAuth();
          queryClient.clear();
          set({ user: null, token: null, isAuthenticated: false, isLoading: false });
          return;
        }

        const cachedUserStr = await storage.getUser();
        if (cachedUserStr) {
          const cachedUser = JSON.parse(cachedUserStr) as User;
          set({ user: cachedUser, token, isAuthenticated: true, isLoading: false });
        } else {
          set({ user: null, token: null, isAuthenticated: false, isLoading: false });
        }

        console.error('Failed to fetch user profile:', error);
      }
    } catch (error) {
      console.error('Failed to initialize auth:', error);
      set({ user: null, token: null, isAuthenticated: false, isLoading: false });
    }
  },

  setLoading: (loading: boolean) => {
    set({ isLoading: loading });
  },
}));
