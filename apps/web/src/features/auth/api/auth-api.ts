import { api } from '../../../shared/api/client';
import type { LoginPayload, LoginResponse } from '../types/auth-types';

export const authApi = {
  async login(payload: LoginPayload): Promise<LoginResponse> {
    const { data } = await api.post<LoginResponse>('/login', payload);
    return data;
  },
};
