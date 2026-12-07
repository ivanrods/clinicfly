import {
  AppBar,
  Box,
  Button,
  Chip,
  Stack,
  Toolbar,
  Typography,
} from '@mui/material';
import { Link as RouterLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../features/auth/hooks/use-auth';
import { useLogout } from '../../features/auth/hooks/use-logout';
import type { UserRole } from '../../shared/lib/token-storage';
import { paths } from '../../shared/routing/paths';
import { ROLE_LABELS } from '../../shared/routing/role-access';

interface NavItem {
  label: string;
  to: string;
  roles: readonly UserRole[];
  doctorLabel?: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Usuários', to: paths.users, roles: ['ADMIN'] },
  { label: 'Pacientes', to: paths.patients, roles: ['ADMIN', 'RECEPTIONIST', 'DOCTOR'] },
  { label: 'Médicos', to: paths.doctors, roles: ['ADMIN'] },
  {
    label: 'Consultas',
    doctorLabel: 'Minha Agenda',
    to: paths.appointments,
    roles: ['ADMIN', 'RECEPTIONIST', 'DOCTOR'],
  },
  { label: 'Prontuários', to: paths.medicalRecords, roles: ['DOCTOR'] },
];

function isActivePath(pathname: string, to: string): boolean {
  return pathname === to || pathname.startsWith(`${to}/`);
}

export function AppLayout() {
  const location = useLocation();
  const { user, role, isDoctor, doctorId } = useAuth();
  const { logout } = useLogout();

  const visibleItems = NAV_ITEMS.filter((item) => role && item.roles.includes(role));

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
      }}
    >
      <AppBar
        position="static"
        color="default"
        elevation={0}
        sx={{ borderBottom: 1, borderColor: 'divider' }}
      >
        <Toolbar sx={{ gap: 2, flexWrap: 'wrap' }}>
          <Typography
            variant="h6"
            component={RouterLink}
            to={paths.home}
            sx={{ color: 'inherit', textDecoration: 'none', mr: 1 }}
          >
            ClinicFly
          </Typography>

          <Stack direction="row" spacing={1} sx={{ flexGrow: 1, flexWrap: 'wrap' }}>
            {visibleItems.map((item) => {
              const label =
                isDoctor && item.doctorLabel ? item.doctorLabel : item.label;
              const active = isActivePath(location.pathname, item.to);

              return (
                <Button
                  key={item.to}
                  component={RouterLink}
                  to={item.to}
                  color={active ? 'primary' : 'inherit'}
                  variant={active ? 'outlined' : 'text'}
                  size="small"
                >
                  {label}
                </Button>
              );
            })}
          </Stack>

          {user && role && (
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                {user.name}
              </Typography>
              <Chip label={ROLE_LABELS[role]} size="small" variant="outlined" />
              {isDoctor && !doctorId && (
                <Chip label="Sem vínculo médico" size="small" color="warning" />
              )}
            </Stack>
          )}

          <Button onClick={logout} variant="outlined" size="small">
            Sair
          </Button>
        </Toolbar>
      </AppBar>

      <Box component="main" sx={{ flex: 1, p: 3 }}>
        <Outlet />
      </Box>
    </Box>
  );
}
