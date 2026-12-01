import { useMutation, useQueryClient } from '@tanstack/react-query';
import { medicalRecordApi } from '../api/medical-record-api';
import { medicalRecordKeys } from '../api/medical-record-keys';
import type {
  MedicalRecord,
  UpdateMedicalRecordPayload,
} from '../types/medical-record-types';

export interface UpdateMedicalRecordVariables {
  id: number;
  payload: UpdateMedicalRecordPayload;
}

export function useUpdateMedicalRecord() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: UpdateMedicalRecordVariables): Promise<MedicalRecord> =>
      medicalRecordApi.update(id, payload),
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
