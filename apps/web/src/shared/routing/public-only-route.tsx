import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../features/auth/hooks/use-auth';
import { getDefaultPathForRole } from './role-access';
import { paths } from './paths';

export function PublicOnlyRoute() {
  const { isAuthenticated, role } = useAuth();

  if (!isAuthenticated) {
    return <Outlet />;
  }

  const destination = role ? getDefaultPathForRole(role) : paths.home;
  return <Navigate to={destination} replace />;
}
