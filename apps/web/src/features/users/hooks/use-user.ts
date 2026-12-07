import { useQuery } from '@tanstack/react-query';
import { userApi } from '../api/user-api';
import { userKeys } from '../api/user-keys';

export function useUser(id: number | undefined) {
  const userId = id ?? 0;

  return useQuery({
    queryKey: userKeys.detail(userId),
    queryFn: () => userApi.getById(userId),
    enabled: userId > 0,
  });
}
