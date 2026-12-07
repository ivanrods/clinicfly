export const USER_ROLES = ['ADMIN', 'RECEPTIONIST', 'DOCTOR'] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: 'Administrador',
  RECEPTIONIST: 'Recepcionista',
  DOCTOR: 'Médico',
};

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  doctorId?: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export type UpdateUserPayload = Partial<{
  name: string;
  email: string;
  password: string;
  role: UserRole;
}>;
