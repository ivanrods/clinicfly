import { useMutation, useQueryClient } from '@tanstack/react-query';
import { medicalRecordApi } from '../api/medical-record-api';
import { medicalRecordKeys } from '../api/medical-record-keys';

export function useDeleteMedicalRecord() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number): Promise<void> => medicalRecordApi.remove(id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: medicalRecordKeys.detail(id) });
      void queryClient.invalidateQueries({
        queryKey: medicalRecordKeys.lists(),
      });
    },
  });
}
