import type { UserRole } from '../../../shared/auth/roles';

export interface LoginUserDTO {
  email: string;
  password: string;
}

export interface LoginResultDTO {
  user: {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    doctorId?: number;
  };
  token: string;
}
