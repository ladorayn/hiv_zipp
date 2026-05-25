
export interface Checkup {
  id: number;
  user_id: number;
  clinic_id: number;
  checkup_date: string; // e.g. "2024-01-15"
  checkup_type: string;
  cd4_count: number;
  cd4_remark: string;
  viral_load: number;
  viral_load_remark: string;
  remarks: string;
  image: string;
  created_at: string;
  updated_at: string;
  clinic: Clinic;
  user: User;
  image_url: string;
}

export interface Clinic {
  id: number;
  name: string;
  address: string;
  phone: string;
  email: string;
  latitude: number;
  longitude: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  distance: number;
  user: User;
  work_schedules: WorkSchedule[];
}

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  date_of_birth: string;
  gender: 'male' | 'female' | string; // fleksibel kalau backend bisa kirim lain
  address: string;
  is_active: boolean;
  email_verified_at: string;
  created_at: string;
  updated_at: string;
}

export interface WorkSchedule {
  id: number;
  clinic_id: number;
  day_of_week:
    | 'monday'
    | 'tuesday'
    | 'wednesday'
    | 'thursday'
    | 'friday'
    | 'saturday'
    | 'sunday'
    | string;
  start_time: string;
  end_time: string;
  is_working_day: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateCheckupRequest {
  checkup_date: string;
  checkup_type: string;
  cd4_count: number;
  cd4_remark: string;
  viral_load: number;
  viral_load_remark: string;
  remarks?: string;
  image?: RNFile | null;
}

export type RNFile = {
  uri: string;
  name: string;
  size?: number | null;
  mimeType: string;
};