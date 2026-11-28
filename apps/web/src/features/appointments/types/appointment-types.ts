import type { Doctor } from '../../doctors/types/doctor-types';
import type { Patient } from '../../patients/types/patient-types';

export const APPOINTMENT_STATUSES = [
  'scheduled',
  'confirmed',
  'completed',
  'cancelled',
] as const;

export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  scheduled: 'Agendado',
  confirmed: 'Confirmado',
  completed: 'Concluído',
  cancelled: 'Cancelado',
};

export interface Appointment {
  id: number;
  patientId: number;
  doctorId: number;
  date: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  reason: string | null;
  notes: string | null;
  patient?: Patient;
  doctor?: Doctor;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAppointmentPayload {
  patientId: number;
  doctorId: number;
  date: string;
  startTime: string;
  endTime: string;
  status?: AppointmentStatus;
  reason?: string | null;
  notes?: string | null;
}

export type UpdateAppointmentPayload = Partial<CreateAppointmentPayload>;

export interface AppointmentFilters {
  date?: string;
  startDate?: string;
  endDate?: string;
  doctorId?: number;
  patientId?: number;
  status?: AppointmentStatus;
}

export const APPOINTMENT_STATUS_COLORS: Record<
  AppointmentStatus,
  'default' | 'info' | 'primary' | 'success'
> = {
  scheduled: 'info',
  confirmed: 'success',
  completed: 'primary',
  cancelled: 'default',
};
