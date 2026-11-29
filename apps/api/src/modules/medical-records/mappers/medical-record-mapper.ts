import type MedicalRecord from '../../../shared/database/models/medical-record';
import { toAppointmentResponse } from '../../appointments/mappers/appointment-mapper';
import { toDoctorResponse } from '../../doctors/mappers/doctor-mapper';
import { toPatientResponse } from '../../patients/mappers/patient-mapper';
import type { MedicalRecordResponseDTO } from '../dto/medical-record-response-dto';

export function toMedicalRecordResponse(
  medicalRecord: MedicalRecord,
): MedicalRecordResponseDTO {
  return {
    id: medicalRecord.id,
    appointmentId: medicalRecord.appointmentId,
    patientId: medicalRecord.patientId,
    doctorId: medicalRecord.doctorId,
    chiefComplaint: medicalRecord.chiefComplaint,
    diagnosis: medicalRecord.diagnosis,
    notes: medicalRecord.notes,
    appointment: medicalRecord.appointment
      ? toAppointmentResponse(medicalRecord.appointment)
      : undefined,
    patient: medicalRecord.patient
      ? toPatientResponse(medicalRecord.patient)
      : undefined,
    doctor: medicalRecord.doctor
      ? toDoctorResponse(medicalRecord.doctor)
      : undefined,
    createdAt: medicalRecord.createdAt.toISOString(),
    updatedAt: medicalRecord.updatedAt.toISOString(),
  };
}
