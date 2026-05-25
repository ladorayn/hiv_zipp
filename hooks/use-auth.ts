import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '@/api/auth';
import { useAuthStore } from '@/store/auth-store';
import { LoginRequest, RegisterRequest } from '@/types/auth';
import { getErrorMessage } from '@/lib/error-handler';

/**
 * Hook for user login
 */
export const useLogin = () => {
  const { setAuth } = useAuthStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (credentials: LoginRequest) => authApi.login(credentials),
    onSuccess: async (data) => {
      await setAuth(data.user, data.token);
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
    onError: (error) => {
      console.error('Login failed:', getErrorMessage(error));
    },
  });
};

/**
 * Hook for user registration
 */
export const useRegister = () => {
  const { setAuth } = useAuthStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: RegisterRequest) => authApi.register(data),
    onSuccess: async (data) => {
      await setAuth(data.user, data.token);
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
    onError: (error) => {
      console.error('Registration failed:', getErrorMessage(error));
    },
  });
};

/**
 * Hook for user logout
 */
export const useLogout = () => {
  const { clearAuth } = useAuthStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authApi.logout(),
    onSuccess: async () => {
      await clearAuth();
      queryClient.clear();
    },
    onError: async (error) => {
      // Even if API call fails, clear local auth
      console.error('Logout failed:', getErrorMessage(error));
      await clearAuth();
      queryClient.clear();
    },
  });
};

/**
 * Hook to get current auth state
 */
export const useAuth = () => {
  const { user, isAuthenticated, isLoading } = useAuthStore();
  return { user, isAuthenticated, isLoading };
};
