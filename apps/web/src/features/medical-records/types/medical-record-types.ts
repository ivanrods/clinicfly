import type { Appointment } from '../../appointments/types/appointment-types';
import type { Doctor } from '../../doctors/types/doctor-types';
import type { Patient } from '../../patients/types/patient-types';

export interface MedicalRecord {
  id: number;
  appointmentId: number;
  patientId: number;
  doctorId: number;
  chiefComplaint: string;
  diagnosis: string;
  notes: string | null;
  appointment?: Appointment;
  patient?: Patient;
  doctor?: Doctor;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMedicalRecordPayload {
  appointmentId: number;
  patientId: number;
  doctorId: number;
  chiefComplaint: string;
  diagnosis: string;
  notes?: string | null;
}

export type UpdateMedicalRecordPayload = Partial<
  Pick<CreateMedicalRecordPayload, 'chiefComplaint' | 'diagnosis' | 'notes'>
>;

export interface MedicalRecordFilters {
  appointmentId?: number;
  patientId?: number;
  doctorId?: number;
  /** Filtra por createdAt >= início do dia (YYYY-MM-DD). */
  startDate?: string;
  /** Filtra por createdAt <= fim do dia (YYYY-MM-DD). */
  endDate?: string;
}
