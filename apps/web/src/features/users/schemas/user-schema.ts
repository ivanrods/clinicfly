import { z } from 'zod';
import { USER_ROLES } from '../types/user-types';

export const userRoleSchema = z.enum(USER_ROLES);

const nameSchema = z
  .string()
  .trim()
  .min(2, 'O nome deve ter no mínimo 2 caracteres')
  .max(100, 'O nome deve ter no máximo 100 caracteres');

const emailSchema = z.email('Informe um e-mail válido');

const passwordRequiredSchema = z
  .string()
  .min(6, 'A senha deve ter no mínimo 6 caracteres')
  .max(50, 'A senha deve ter no máximo 50 caracteres');

const passwordOptionalSchema = z
  .string()
  .max(50, 'A senha deve ter no máximo 50 caracteres')
  .refine((value) => value === '' || value.length >= 6, {
    message: 'A senha deve ter no mínimo 6 caracteres',
  });

export const createUserFormSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordRequiredSchema,
  role: userRoleSchema,
});

export const editUserFormSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  // Vazio = não alterar senha (o payload remove a senha vazia no update).
  password: passwordOptionalSchema,
  role: userRoleSchema,
});

export const createUserSchema = createUserFormSchema;
export const updateUserSchema = createUserFormSchema
  .extend({
    password: passwordRequiredSchema.optional(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Informe ao menos um campo',
  });

export type CreateUserFormValues = z.infer<typeof createUserFormSchema>;
export type EditUserFormValues = z.infer<typeof editUserFormSchema>;
export type UserFormValues = {
  name: string;
  email: string;
  password: string;
  role: z.infer<typeof userRoleSchema>;
};
