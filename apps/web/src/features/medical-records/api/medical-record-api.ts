import { api } from '../../../shared/api/client';
import type {
  CreateMedicalRecordPayload,
  MedicalRecord,
  MedicalRecordFilters,
  UpdateMedicalRecordPayload,
} from '../types/medical-record-types';

function buildParams(
  filters: MedicalRecordFilters,
): Record<string, string | number> {
  const params: Record<string, string | number> = {};

  if (filters.appointmentId !== undefined) {
    params.appointmentId = filters.appointmentId;
  }
  if (filters.patientId !== undefined) {
    params.patientId = filters.patientId;
  }
  if (filters.doctorId !== undefined) {
    params.doctorId = filters.doctorId;
  }
  if (filters.startDate !== undefined) {
    params.startDate = filters.startDate;
  }
  if (filters.endDate !== undefined) {
    params.endDate = filters.endDate;
  }

  return params;
}

function normalizeText(value?: string | null): string | null {
  const trimmed = value?.trim() ?? '';

  return trimmed.length > 0 ? trimmed : null;
}

function normalizeCreatePayload(
  payload: CreateMedicalRecordPayload,
): CreateMedicalRecordPayload {
  return {
    ...payload,
    notes: normalizeText(payload.notes),
  };
}

function normalizeUpdatePayload(
  payload: UpdateMedicalRecordPayload,
): UpdateMedicalRecordPayload {
  const normalized: UpdateMedicalRecordPayload = { ...payload };

  if ('notes' in normalized) {
    normalized.notes = normalizeText(normalized.notes);
  }

  return normalized;
}

export const medicalRecordApi = {
  async getAll(filters: MedicalRecordFilters = {}): Promise<MedicalRecord[]> {
    const { data } = await api.get<MedicalRecord[]>('/medical-records', {
      params: buildParams(filters),
    });
    return data;
  },

  async getById(id: number): Promise<MedicalRecord> {
    const { data } = await api.get<MedicalRecord>(`/medical-records/${id}`);
    return data;
  },

  async create(payload: CreateMedicalRecordPayload): Promise<MedicalRecord> {
    const { data } = await api.post<MedicalRecord>(
      '/medical-records',
      normalizeCreatePayload(payload),
    );
    return data;
  },

  async update(
    id: number,
    payload: UpdateMedicalRecordPayload,
  ): Promise<MedicalRecord> {
    const { data } = await api.patch<MedicalRecord>(
      `/medical-records/${id}`,
      normalizeUpdatePayload(payload),
    );
    return data;
  },

  async remove(id: number): Promise<void> {
    await api.delete(`/medical-records/${id}`);
  },
};
