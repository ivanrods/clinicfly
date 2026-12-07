import { useMutation, useQueryClient } from '@tanstack/react-query';
import { userApi } from '../api/user-api';
import { userKeys } from '../api/user-keys';
import type { CreateUserPayload, User } from '../types/user-types';

export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateUserPayload): Promise<User> =>
      userApi.create(payload),
    onSuccess: (user) => {
      queryClient.setQueryData(userKeys.detail(user.id), user);
      void queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
  });
}
