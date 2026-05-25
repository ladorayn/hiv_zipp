import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { router } from 'expo-router';
import { storage } from './storage';
import { useAuthStore } from '@/store/auth-store';
import { queryClient } from '@/lib/query-client';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://hivcheck.test-codenesia.com';

let isHandlingUnauthorized = false;

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      timeout: 30000,
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor - add auth token
    this.client.interceptors.request.use(
      async (config: InternalAxiosRequestConfig) => {
        const token = await storage.getToken();
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor - handle errors
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        // Handle 401 Unauthorized - clear auth and redirect to login
        if (error.response?.status === 401) {
          if (isHandlingUnauthorized) {
            return Promise.reject(error);
          }

          isHandlingUnauthorized = true;

          try {
            const state = useAuthStore.getState();

            if (state.isAuthenticated || state.token) {
              try {
                await state.clearAuth();
              } catch (clearError) {
                console.error('Failed to clear auth store after 401:', clearError);
              }

              try {
                router.replace('/login');
              } catch (navigationError) {
                console.error('Failed to navigate after 401:', navigationError);
              }
            } else {
              await storage.clearAuth();
              queryClient.clear();
            }
          } finally {
            isHandlingUnauthorized = false;
          }
        }
        return Promise.reject(error);
      }
    );
  }

  public getInstance(): AxiosInstance {
    return this.client;
  }
}

export const apiClient = new ApiClient().getInstance();
