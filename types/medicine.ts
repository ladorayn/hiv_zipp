export type MedicineFrequency = 'daily' | 'custom';

export interface Medicine {
  id: number;
  name: string;
  type?: string | null;
  dosage?: string | null;
  stock_status?: string | null;
  stock_quantity?: number | null;
  description?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface MedicineLog {
  id: number;
  medicine_reminder_id: number;
  scheduled_date: string;
  scheduled_time: string;
  status: 'pending' | 'taken' | 'skipped';
  taken_at?: string | null;
  notes?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface MedicineReminder {
  id: number;
  user_id?: number;
  medicine_id: number;
  medicine?: Medicine;
  reminder_times: string[];
  frequency: MedicineFrequency;
  custom_days?: string[] | null;
  notes?: string | null;
  is_active: boolean;
  logs?: MedicineLog[];
  created_at?: string;
  updated_at?: string;
}

export interface FetchMedicineRemindersParams {
  date?: string;
  is_active?: boolean;
  from_date?: string;
  to_date?: string;
  with_logs?: boolean | number;
}

export interface MedicineLogRequest {
  medicine_reminder_id: number;
  scheduled_date: string;
  scheduled_time: string;
  status: 'taken' | 'skipped';
  notes?: string;
}

export interface CreateMedicineReminderRequest {
  medicine_id: number;
  reminder_times: string[];
  frequency: MedicineFrequency;
  custom_days?: string[];
  notes?: string;
  is_active?: boolean;
}

export interface MedicineLogStatistics {
  total_scheduled: number;
  total_taken: number;
  total_skipped: number;
  total_pending: number;
  adherence_rate: number;
}

export interface FetchMedicineLogsParams {
  status?: 'pending' | 'taken' | 'skipped';
  date?: string;
  from_date?: string;
  to_date?: string;
}
