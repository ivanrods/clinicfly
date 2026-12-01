import type { MedicalRecordFilters } from '../types/medical-record-types';

export const medicalRecordKeys = {
  all: ['medical-records'] as const,
  lists: () => [...medicalRecordKeys.all, 'list'] as const,
  list: (filters: MedicalRecordFilters = {}) =>
    [...medicalRecordKeys.lists(), { ...filters }] as const,
  details: () => [...medicalRecordKeys.all, 'detail'] as const,
  detail: (id: number) => [...medicalRecordKeys.details(), id] as const,
};
