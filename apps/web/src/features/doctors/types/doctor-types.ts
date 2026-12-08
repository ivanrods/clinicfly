import type { UserRole } from '../../users/types/user-types';

export interface DoctorUserLink {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface Doctor {
  id: number;
  name: string;
  crm: string;
  specialty: string;
  phone: string | null;
  email: string;
  isActive: boolean;
  userId: number | null;
  user?: DoctorUserLink | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDoctorPayload {
  name: string;
  crm: string;
  specialty: string;
  phone?: string | null;
  email: string;
  userId?: number | null;
}

export type UpdateDoctorPayload = Partial<CreateDoctorPayload> & {
  isActive?: boolean;
};
