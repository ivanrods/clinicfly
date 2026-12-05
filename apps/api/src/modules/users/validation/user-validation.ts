import { z } from 'zod';
import { USER_ROLES } from '../../../shared/auth/roles';

export const createUserSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.email(),
  password: z.string().min(6).max(50),
  role: z.enum(USER_ROLES),
});

export const updateUserSchema = z
  .object({
    name: z.string().min(2).max(100).optional(),
    email: z.email().optional(),
    password: z.string().min(6).max(50).optional(),
    role: z.enum(USER_ROLES).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Informe ao menos um campo',
  });

export const userIdSchema = z.coerce.number().int().positive();
