import { api } from '../../../shared/api/client';
import type {
  CreateUserPayload,
  UpdateUserPayload,
  User,
} from '../types/user-types';

function normalizeCreatePayload(payload: CreateUserPayload): CreateUserPayload {
  return {
    ...payload,
    name: payload.name.trim(),
    email: payload.email.trim(),
  };
}

function normalizeUpdatePayload(payload: UpdateUserPayload): UpdateUserPayload {
  const normalized: UpdateUserPayload = { ...payload };

  if (typeof normalized.name === 'string') {
    normalized.name = normalized.name.trim();
  }

  if (typeof normalized.email === 'string') {
    normalized.email = normalized.email.trim();
  }

  // Na edição, senha vazia/ausente não deve ser enviada.
  if (
    typeof normalized.password !== 'string' ||
    normalized.password.trim() === ''
  ) {
    delete normalized.password;
  }

  return normalized;
}

export const userApi = {
  async getAll(): Promise<User[]> {
    const { data } = await api.get<User[]>('/users');
    return data;
  },

  async getById(id: number): Promise<User> {
    const { data } = await api.get<User>(`/users/${id}`);
    return data;
  },

  async create(payload: CreateUserPayload): Promise<User> {
    const { data } = await api.post<User>(
      '/users',
      normalizeCreatePayload(payload),
    );
    return data;
  },

  async update(id: number, payload: UpdateUserPayload): Promise<User> {
    const { data } = await api.patch<User>(
      `/users/${id}`,
      normalizeUpdatePayload(payload),
    );
    return data;
  },

  async remove(id: number): Promise<void> {
    await api.delete(`/users/${id}`);
  },
};
