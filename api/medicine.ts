import { apiClient } from '@/lib/api-client';
import {
  CreateMedicineReminderRequest,
  FetchMedicineRemindersParams,
  Medicine,
  MedicineLog,
  MedicineLogRequest,
  MedicineLogStatistics,
  FetchMedicineLogsParams,
  MedicineReminder,
} from '@/types/medicine';

const MEDICINES_PATH = '/api/v1/medicines';
const MEDICINE_REMINDERS_PATH = '/api/v1/medicine-reminders';
const MEDICINE_LOGS_PATH = '/api/v1/medicine-logs';
const MEDICINE_STATS_PATH = `${MEDICINE_LOGS_PATH}/statistics`;

type ApiListResponse<T> = {
  success: boolean;
  data: T;
};

type ApiItemResponse<T> = {
  success: boolean;
  message?: string;
  data: T;
};

export const medicineApi = {
  async getMedicines(params?: Record<string, unknown>): Promise<Medicine[]> {
    const response = await apiClient.get<ApiListResponse<Medicine[]>>(MEDICINES_PATH, {
      params,
    });
    return response.data.data ?? [];
  },

  async getReminders(params?: FetchMedicineRemindersParams): Promise<MedicineReminder[]> {
    const response = await apiClient.get<ApiListResponse<MedicineReminder[]>>(
      MEDICINE_REMINDERS_PATH,
      {
        params,
      }
    );
    return response.data.data ?? [];
  },

  async createReminder(data: CreateMedicineReminderRequest): Promise<MedicineReminder> {
    const response = await apiClient.post<ApiItemResponse<MedicineReminder>>(
      MEDICINE_REMINDERS_PATH,
      data
    );
    return response.data.data;
  },

  async logReminder(payload: MedicineLogRequest): Promise<MedicineLog> {
    const response = await apiClient.post<ApiItemResponse<MedicineLog>>(MEDICINE_LOGS_PATH, payload);
    return response.data.data;
  },

  async deleteLog(id: number): Promise<void> {
    await apiClient.delete(`${MEDICINE_LOGS_PATH}/${id}`);
  },

  async getStatistics(days?: number): Promise<MedicineLogStatistics> {
    const response = await apiClient.get<ApiItemResponse<MedicineLogStatistics>>(MEDICINE_STATS_PATH, {
      params: days ? { days } : undefined,
    });
    return response.data.data;
  },

  async getLogs(params?: FetchMedicineLogsParams): Promise<MedicineLog[]> {
    const response = await apiClient.get<ApiListResponse<MedicineLog[]>>(MEDICINE_LOGS_PATH, {
      params,
    });
    return response.data.data ?? [];
  },

  async deleteReminder(id: number, reminderTime?: string): Promise<void> {
    const config = reminderTime ? { params: { reminder_time: reminderTime } } : undefined;
    await apiClient.delete(`${MEDICINE_REMINDERS_PATH}/${id}`, config);
  },
};
