import { useMutation, useQueryClient } from '@tanstack/react-query';
import { appointmentApi } from '../api/appointment-api';
import { appointmentKeys } from '../api/appointment-keys';

export function useDeleteAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number): Promise<void> => appointmentApi.remove(id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: appointmentKeys.detail(id) });
      void queryClient.invalidateQueries({
        queryKey: appointmentKeys.lists(),
      });
    },
  });
}
