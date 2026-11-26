import { useMutation, useQueryClient } from '@tanstack/react-query';
import { appointmentApi } from '../api/appointment-api';
import { appointmentKeys } from '../api/appointment-keys';
import type {
  Appointment,
  CreateAppointmentPayload,
} from '../types/appointment-types';

export function useCreateAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateAppointmentPayload): Promise<Appointment> =>
      appointmentApi.create(payload),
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
