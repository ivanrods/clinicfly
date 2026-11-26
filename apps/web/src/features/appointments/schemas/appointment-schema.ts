import { z } from 'zod';
import { APPOINTMENT_STATUSES } from '../types/appointment-types';

const timeSchema = z
  .string()
  .trim()
  .regex(
    /^([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/,
    'Horário deve estar no formato HH:mm',
  );

function isTimeOrderValid(startTime: string, endTime: string): boolean {
  return startTime.slice(0, 5) < endTime.slice(0, 5);
}

export const appointmentFields = z.object({
  patientId: z.coerce.number().int().positive('Selecione um paciente'),
  doctorId: z.coerce.number().int().positive('Selecione um médico'),
  date: z.iso.date('Data inválida'),
  startTime: timeSchema,
  endTime: timeSchema,
  status: z.enum(APPOINTMENT_STATUSES).optional(),
  reason: z
    .string()
    .trim()
    .max(500, 'O motivo deve ter no máximo 500 caracteres')
    .optional(),
  notes: z
    .string()
    .trim()
    .max(1000, 'As observações devem ter no máximo 1000 caracteres')
    .optional(),
});

export const createAppointmentSchema = appointmentFields.refine(
  (data) => isTimeOrderValid(data.startTime, data.endTime),
  {
    message: 'O horário final deve ser maior que o inicial',
    path: ['endTime'],
  },
);

export const updateAppointmentSchema = appointmentFields
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Informe ao menos um campo',
  })
  .refine(
    (data) =>
      !data.startTime ||
      !data.endTime ||
      isTimeOrderValid(data.startTime, data.endTime),
    {
      message: 'O horário final deve ser maior que o inicial',
      path: ['endTime'],
    },
  );

export type AppointmentFormValues = z.infer<typeof appointmentFields>;
export type UpdateAppointmentFormValues = z.infer<
  typeof updateAppointmentSchema
>;
