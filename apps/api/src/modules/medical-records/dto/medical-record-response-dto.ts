import type { AppointmentResponseDTO } from '../../appointments/dto/appointment-response-dto';
import type { DoctorResponseDTO } from '../../doctors/dto/doctor-response-dto';
import type { PatientResponseDTO } from '../../patients/dto/patient-response-dto';

export interface MedicalRecordResponseDTO {
  id: number;
  appointmentId: number;
  patientId: number;
  doctorId: number;
  chiefComplaint: string;
  diagnosis: string;
  notes: string | null;
  appointment?: AppointmentResponseDTO;
  patient?: PatientResponseDTO;
  doctor?: DoctorResponseDTO;
  createdAt: string;
  updatedAt: string;
}
