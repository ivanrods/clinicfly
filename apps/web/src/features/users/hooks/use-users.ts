import { useQuery } from '@tanstack/react-query';
import { userApi } from '../api/user-api';
import { userKeys } from '../api/user-keys';

export function useUsers() {
  return useQuery({
    queryKey: userKeys.list(),
    queryFn: () => userApi.getAll(),
  });
}
