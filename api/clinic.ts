import { apiClient } from '@/lib/api-client';
import { Clinic } from '@/types/clinic';

const CLINIC_PATH = '/api/v1/clinics';

type ApiListResponse<T> = {
  success: boolean;
  data: T;
};

type ApiItemResponse<T> = {
  success: boolean;
  message?: string;
  data: T;
};

export const clinicApi = {
  async getClinics(params?: Record<string, unknown>): Promise<Clinic[]> {
    const response = await apiClient.get<ApiListResponse<Clinic[]>>(CLINIC_PATH, {
      params,
    });
    return response.data.data ?? [];
  },

  async getClinicDetails(params: {
    id: string | number;
    latitude?: number;
    longitude?: number;
  }): Promise<Clinic> {
    const { id, latitude, longitude } = params;

    const response = await apiClient.get<ApiItemResponse<Clinic>>(
      `${CLINIC_PATH}/${id}`,
      {
        params: {
          latitude,
          longitude,
        },
      }
    );

    return response.data.data;
  },

};
