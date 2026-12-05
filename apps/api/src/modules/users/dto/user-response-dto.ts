import type { UserRole } from '../../../shared/auth/roles';

export interface UserResponseDTO {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}
