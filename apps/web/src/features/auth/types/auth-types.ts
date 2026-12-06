import type { SessionUser } from '../../../shared/lib/token-storage';

export type AuthUser = SessionUser;

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: AuthUser;
  token: string;
}
