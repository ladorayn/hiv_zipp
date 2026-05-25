import { apiClient } from '@/lib/api-client';
import { Checkup, CreateCheckupRequest } from '@/types/checkup';

const CHECKUP_PATH = '/api/v1/user/checkups';

type ApiListResponse<T> = {
  success: boolean;
  data: T;
};

type ApiItemResponse<T> = {
  success: boolean;
  message?: string;
  data: T;
};

export const checkupApi = {
  async getCheckup(params?: Record<string, unknown>): Promise<Checkup[]> {
    const response = await apiClient.get<ApiListResponse<Checkup[]>>(CHECKUP_PATH, {
      params,
    });
    return response.data.data ?? [];
  },

  async createCheckup(data: FormData): Promise<Checkup> {
    const response = await apiClient.post<ApiItemResponse<Checkup>>(CHECKUP_PATH, data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.data ?? [];
  },

  async getCheckupDetail(params: {
    id: string | number;
  }): Promise<Checkup> {
    const { id } = params;

    const response = await apiClient.get<ApiItemResponse<Checkup>>(
      `${CHECKUP_PATH}/${id}`,
    );

    return response.data.data ?? [];
  },

  async updateCheckup(id: string | number, data: FormData): Promise<Checkup> {
    data.append('_method', 'PUT');

    const response = await apiClient.post<ApiItemResponse<Checkup>>(
      `${CHECKUP_PATH}/${id}`,
      data,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    return response.data.data ?? [];
  },

  async deleteLog(id: number): Promise<void> {
    await apiClient.delete(`${CHECKUP_PATH}/${id}`);
  },
};
