import { apiClient } from '@/lib/api-client';
import {
  AuthResponse,
  ForgotPasswordRequest,
  LoginRequest,
  MessageResponse,
  RegisterRequest,
} from '@/types/auth';

const AUTH_BASE_PATH = '/api/v1/auth';

export const authApi = {
  /**
   * Login user with email and password
   * @param credentials - Email and password
   * @returns User data and authentication token
   */
  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>(`${AUTH_BASE_PATH}/login`, credentials);
    return response.data;
  },

  /**
   * Register new user
   * @param data - User registration data
   * @returns User data and authentication token
   */
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>(`${AUTH_BASE_PATH}/register`, data);
    return response.data;
  },

  /**
   * Logout current user
   * Requires authentication token
   */
  logout: async (): Promise<void> => {
    await apiClient.post(`${AUTH_BASE_PATH}/logout`);
  },

  /**
   * Request password reset and send new password via email
   * @param data - Email address to receive new password
   */
  forgotPassword: async (data: ForgotPasswordRequest): Promise<MessageResponse> => {
    const response = await apiClient.post<MessageResponse>(
      `${AUTH_BASE_PATH}/forgot-password`,
      data
    );
    return response.data;
  },
};
