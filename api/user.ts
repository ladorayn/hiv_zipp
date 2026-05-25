import { apiClient } from '@/lib/api-client';
import { User } from '@/types/auth';

const USER_BASE_PATH = '/api/v1/user';

export const userApi = {
  async getProfile(): Promise<User> {
    const response = await apiClient.get<{ success: boolean; data: User }>(
      `${USER_BASE_PATH}/profile`
    );
    return response.data.data;
  },
};
