import { useQuery } from '@tanstack/react-query';
import { medicalRecordApi } from '../api/medical-record-api';
import { medicalRecordKeys } from '../api/medical-record-keys';

export function useMedicalRecord(id: number | undefined) {
  const medicalRecordId = id ?? 0;

  return useQuery({
    queryKey: medicalRecordKeys.detail(medicalRecordId),
    queryFn: () => medicalRecordApi.getById(medicalRecordId),
    enabled: medicalRecordId > 0,
  });
}
