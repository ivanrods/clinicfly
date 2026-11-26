import { useQuery } from '@tanstack/react-query';
import { appointmentApi } from '../api/appointment-api';
import { appointmentKeys } from '../api/appointment-keys';
import type { AppointmentFilters } from '../types/appointment-types';

export function useAppointments(filters: AppointmentFilters = {}) {
  return useQuery({
    queryKey: appointmentKeys.list(filters),
    queryFn: () => appointmentApi.getAll(filters),
  });
}
