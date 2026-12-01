import { useQuery } from '@tanstack/react-query';
import { medicalRecordApi } from '../api/medical-record-api';
import { medicalRecordKeys } from '../api/medical-record-keys';
import type { MedicalRecordFilters } from '../types/medical-record-types';

export function useMedicalRecords(filters: MedicalRecordFilters = {}) {
  return useQuery({
    queryKey: medicalRecordKeys.list(filters),
    queryFn: () => medicalRecordApi.getAll(filters),
  });
}
