import { useMutation, useQueryClient } from '@tanstack/react-query';
import { appointmentApi } from '../api/appointment-api';
import { appointmentKeys } from '../api/appointment-keys';
import type {
  Appointment,
  UpdateAppointmentPayload,
} from '../types/appointment-types';

export interface UpdateAppointmentVariables {
  id: number;
  payload: UpdateAppointmentPayload;
}

export function useUpdateAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: UpdateAppointmentVariables): Promise<Appointment> =>
      appointmentApi.update(id, payload),
    onSuccess: (appointment) => {
      queryClient.setQueryData(
        appointmentKeys.detail(appointment.id),
        appointment,
      );
      void queryClient.invalidateQueries({
        queryKey: appointmentKeys.lists(),
      });
    },
  });
}
