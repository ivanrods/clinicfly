import { useQuery } from '@tanstack/react-query';
import {
  tokenStorage,
  type AuthSession,
} from '../../../shared/lib/token-storage';

export const authKeys = {
  session: ['auth', 'session'] as const,
};

export function useAuth() {
  const { data: session = null, isLoading } = useQuery<AuthSession | null>({
    queryKey: authKeys.session,
    queryFn: () => tokenStorage.getSession(),
    initialData: () => tokenStorage.getSession(),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const user = session?.user ?? null;
  const role = user?.role ?? null;

  return {
    session,
    user,
    role,
    doctorId: user?.doctorId ?? null,
    isAuthenticated: session !== null,
    isAdmin: role === 'ADMIN',
    isReceptionist: role === 'RECEPTIONIST',
    isDoctor: role === 'DOCTOR',
    isLoading,
  };
}
