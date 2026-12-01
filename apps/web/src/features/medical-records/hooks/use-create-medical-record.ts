import { useMutation, useQueryClient } from '@tanstack/react-query';
import { medicalRecordApi } from '../api/medical-record-api';
import { medicalRecordKeys } from '../api/medical-record-keys';
import type {
  CreateMedicalRecordPayload,
  MedicalRecord,
} from '../types/medical-record-types';

export function useCreateMedicalRecord() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateMedicalRecordPayload): Promise<MedicalRecord> =>
      medicalRecordApi.create(payload),
    onSuccess: (medicalRecord) => {
      queryClient.setQueryData(
        medicalRecordKeys.detail(medicalRecord.id),
        medicalRecord,
      );
      void queryClient.invalidateQueries({
        queryKey: medicalRecordKeys.lists(),
      });
    },
  });
}
