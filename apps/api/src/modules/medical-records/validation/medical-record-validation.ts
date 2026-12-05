import { z } from 'zod';

// Campos editáveis — reaproveitados no create e no update
const medicalRecordEditableFields = z.object({
  chiefComplaint: z
    .string()
    .trim()
    .min(1, 'Informe a queixa principal')
    .max(500, 'Queixa principal deve ter no máximo 500 caracteres'),
  diagnosis: z
    .string()
    .trim()
    .min(1, 'Informe o diagnóstico')
    .max(2000, 'Diagnóstico deve ter no máximo 2000 caracteres'),
  notes: z
    .string()
    .trim()
    .max(4000, 'Observações devem ter no máximo 4000 caracteres')
    .nullish(),
});

const medicalRecordFields = medicalRecordEditableFields.extend({
  appointmentId: z.coerce.number().int().positive(),
  patientId: z.coerce.number().int().positive(),
  // O médico autenticado define o doctorId no service. Quando enviado,
  // precisa coincidir com o médico logado.
  doctorId: z.coerce.number().int().positive().optional(),
});

export const createMedicalRecordSchema = medicalRecordFields;

export const updateMedicalRecordSchema = medicalRecordEditableFields
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Informe ao menos um campo',
  });

export const medicalRecordIdSchema = z.coerce.number().int().positive();

// startDate/endDate filtram o período de criação (createdAt)
export const listMedicalRecordsQuerySchema = z
  .object({
    appointmentId: z.coerce.number().int().positive().optional(),
    patientId: z.coerce.number().int().positive().optional(),
    doctorId: z.coerce.number().int().positive().optional(),
    startDate: z.iso.date().optional(),
    endDate: z.iso.date().optional(),
  })
  .refine(
    (query) =>
      !query.startDate || !query.endDate || query.startDate <= query.endDate,
    {
      message: 'startDate deve ser menor ou igual a endDate',
      path: ['endDate'],
    },
  );
