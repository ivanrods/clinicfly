import type { CreateMedicalRecordDTO } from './create-medical-record-dto';

export type UpdateMedicalRecordDTO = Partial<
  Pick<CreateMedicalRecordDTO, 'chiefComplaint' | 'diagnosis' | 'notes'>
>;
