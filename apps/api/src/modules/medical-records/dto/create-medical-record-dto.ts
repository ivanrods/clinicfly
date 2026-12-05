export interface CreateMedicalRecordDTO {
  appointmentId: number;
  patientId: number;
  doctorId: number;
  chiefComplaint: string;
  diagnosis: string;
  notes?: string | null;
}

/**
 * Dados aceitos do cliente no create. O `doctorId` é preenchido a partir do
 * usuário autenticado; quando enviado, precisa coincidir com o médico logado.
 */
export type CreateMedicalRecordInputDTO = Omit<
  CreateMedicalRecordDTO,
  'doctorId'
> & {
  doctorId?: number;
};
