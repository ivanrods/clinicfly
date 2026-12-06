import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../features/auth/hooks/use-auth';
import type { UserRole } from '../lib/token-storage';
import { paths } from './paths';
import { getDefaultPathForRole } from './role-access';

interface RequireRoleProps {
  roles: readonly UserRole[];
}

export function RequireRole({ roles }: RequireRoleProps) {
  const { isAuthenticated, role } = useAuth();

  if (!isAuthenticated || !role) {
    return <Navigate to={paths.login} replace />;
  }

  if (!roles.includes(role)) {
    return <Navigate to={getDefaultPathForRole(role)} replace />;
  }

  return <Outlet />;
}
