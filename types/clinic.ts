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
  user: ClinicUser;
  work_schedules: WorkSchedule[];
  gmaps_url: string;
  opening_time: string;
  closing_time: string;
  facilities: string[];
}

export interface ClinicUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  date_of_birth: string;
  gender: "male" | "female" | string;
  address: string;
  is_active: boolean;
  email_verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface WorkSchedule {
  id: number;
  clinic_id: number;
  day_of_week:
    | "monday"
    | "tuesday"
    | "wednesday"
    | "thursday"
    | "friday"
    | "saturday"
    | "sunday"
    | string;
  open_minutes: string;
  close_minutes: string;
  is_working_day: boolean;
  created_at: string;
  updated_at: string;
  day_name: string;
}
