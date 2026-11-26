import { useQuery } from '@tanstack/react-query';
import { appointmentApi } from '../api/appointment-api';
import { appointmentKeys } from '../api/appointment-keys';

export function useAppointment(id: number | undefined) {
  const appointmentId = id ?? 0;

  return useQuery({
    queryKey: appointmentKeys.detail(appointmentId),
    queryFn: () => appointmentApi.getById(appointmentId),
    enabled: appointmentId > 0,
  });
}
