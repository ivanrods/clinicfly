import type { UserRole } from '../../../shared/auth/roles';

export interface CreateUserDTO {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}
