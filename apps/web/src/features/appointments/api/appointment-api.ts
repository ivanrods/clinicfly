import { api } from '../../../shared/api/client';
import type {
  Appointment,
  AppointmentFilters,
  CreateAppointmentPayload,
  UpdateAppointmentPayload,
} from '../types/appointment-types';

function buildParams(
  filters: AppointmentFilters,
): Record<string, string | number> {
  const params: Record<string, string | number> = {};

  if (filters.date !== undefined) {
    params.date = filters.date;
  }
  if (filters.startDate !== undefined) {
    params.startDate = filters.startDate;
  }
  if (filters.endDate !== undefined) {
    params.endDate = filters.endDate;
  }
  if (filters.doctorId !== undefined) {
    params.doctorId = filters.doctorId;
  }
  if (filters.patientId !== undefined) {
    params.patientId = filters.patientId;
  }
  if (filters.status !== undefined) {
    params.status = filters.status;
  }

  return params;
}

function normalizeText(value?: string | null): string | null {
  const trimmed = value?.trim() ?? '';

  return trimmed.length > 0 ? trimmed : null;
}

function normalizeCreatePayload(
  payload: CreateAppointmentPayload,
): CreateAppointmentPayload {
  const normalized: CreateAppointmentPayload = {
    ...payload,
    startTime: payload.startTime.slice(0, 5),
    endTime: payload.endTime.slice(0, 5),
  };

  if ('reason' in normalized) {
    normalized.reason = normalizeText(normalized.reason);
  }

  if ('notes' in normalized) {
    normalized.notes = normalizeText(normalized.notes);
  }

  return normalized;
}

function normalizeUpdatePayload(
  payload: UpdateAppointmentPayload,
): UpdateAppointmentPayload {
  const normalized: UpdateAppointmentPayload = { ...payload };

  if (typeof normalized.startTime === 'string') {
    normalized.startTime = normalized.startTime.slice(0, 5);
  }

  if (typeof normalized.endTime === 'string') {
    normalized.endTime = normalized.endTime.slice(0, 5);
  }

  if ('reason' in normalized) {
    normalized.reason = normalizeText(normalized.reason);
  }

  if ('notes' in normalized) {
    normalized.notes = normalizeText(normalized.notes);
  }

  return normalized;
}

export const appointmentApi = {
  async getAll(filters: AppointmentFilters = {}): Promise<Appointment[]> {
    const { data } = await api.get<Appointment[]>('/appointments', {
      params: buildParams(filters),
    });
    return data;
  },

  async getById(id: number): Promise<Appointment> {
    const { data } = await api.get<Appointment>(`/appointments/${id}`);
    return data;
  },

  async create(payload: CreateAppointmentPayload): Promise<Appointment> {
    const { data } = await api.post<Appointment>(
      '/appointments',
      normalizeCreatePayload(payload),
    );
    return data;
  },

  async update(
    id: number,
    payload: UpdateAppointmentPayload,
  ): Promise<Appointment> {
    const { data } = await api.patch<Appointment>(
      `/appointments/${id}`,
      normalizeUpdatePayload(payload),
    );
    return data;
  },

  async remove(id: number): Promise<void> {
    await api.delete(`/appointments/${id}`);
  },
};
