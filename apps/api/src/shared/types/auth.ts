import type { UserRole } from '../auth/roles';

export type AuthUser = {
  id: number;
  email: string;
  role: UserRole;
  doctorId?: number;
};
