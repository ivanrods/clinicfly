export interface CreateMedicalRecordDTO {
  appointmentId: number;
  patientId: number;
  doctorId: number;
  chiefComplaint: string;
  diagnosis: string;
  notes?: string | null;
}
