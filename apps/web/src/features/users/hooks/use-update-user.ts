import { useMutation, useQueryClient } from '@tanstack/react-query';
import { userApi } from '../api/user-api';
import { userKeys } from '../api/user-keys';
import type { UpdateUserPayload, User } from '../types/user-types';

export interface UpdateUserVariables {
  id: number;
  payload: UpdateUserPayload;
}

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: UpdateUserVariables): Promise<User> =>
      userApi.update(id, payload),
    onSuccess: (user) => {
      queryClient.setQueryData(userKeys.detail(user.id), user);
      void queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
  });
}
