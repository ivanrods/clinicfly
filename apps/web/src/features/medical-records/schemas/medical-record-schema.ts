import { z } from 'zod';

export const medicalRecordFormFields = z.object({
  appointmentId: z.number().int().positive('Selecione um agendamento'),
  chiefComplaint: z
    .string()
    .trim()
    .min(1, 'Informe a queixa principal')
    .max(500, 'A queixa principal deve ter no máximo 500 caracteres'),
  diagnosis: z
    .string()
    .trim()
    .min(1, 'Informe o diagnóstico')
    .max(2000, 'O diagnóstico deve ter no máximo 2000 caracteres'),
  notes: z
    .string()
    .trim()
    .max(4000, 'As observações devem ter no máximo 4000 caracteres')
    .optional(),
});

export const createMedicalRecordSchema = medicalRecordFormFields;

export const updateMedicalRecordSchema = z
  .object({
    chiefComplaint: z
      .string()
      .trim()
      .min(1, 'Informe a queixa principal')
      .max(500, 'A queixa principal deve ter no máximo 500 caracteres'),
    diagnosis: z
      .string()
      .trim()
      .min(1, 'Informe o diagnóstico')
      .max(2000, 'O diagnóstico deve ter no máximo 2000 caracteres'),
    notes: z
      .string()
      .trim()
      .max(4000, 'As observações devem ter no máximo 4000 caracteres')
      .optional(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Informe ao menos um campo',
  });

export type MedicalRecordFormValues = z.infer<typeof medicalRecordFormFields>;
export type UpdateMedicalRecordFormValues = z.infer<
  typeof updateMedicalRecordSchema
>;
