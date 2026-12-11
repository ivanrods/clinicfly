import { useState, type ReactNode } from 'react';
import {
  AppBar,
  Avatar,
  Box,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  Assignment as AssignmentIcon,
  CalendarMonth as CalendarMonthIcon,
  DarkMode as DarkModeIcon,
  LightMode as LightModeIcon,
  LocalHospital as LocalHospitalIcon,
  Logout as LogoutIcon,
  Menu as MenuIcon,
  People as PeopleIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../features/auth/hooks/use-auth';
import { useLogout } from '../../features/auth/hooks/use-logout';
import type { UserRole } from '../../shared/lib/token-storage';
import { paths } from '../../shared/routing/paths';
import { ROLE_LABELS } from '../../shared/routing/role-access';
import { useColorMode } from '../../shared/theme/color-mode';
import { ListItemLink } from '../../shared/ui/list-item-link';

interface DrawerOption {
  label: string;
  to: string;
  icon: ReactNode;
  roles: readonly UserRole[];
  doctorLabel?: string;
}

const DRAWER_OPTIONS: DrawerOption[] = [
  {
    label: 'Usuários',
    to: paths.users,
    icon: <PeopleIcon />,
    roles: ['ADMIN'],
  },
  {
    label: 'Pacientes',
    to: paths.patients,
    icon: <PersonIcon />,
    roles: ['ADMIN', 'RECEPTIONIST', 'DOCTOR'],
  },
  {
    label: 'Médicos',
    to: paths.doctors,
    icon: <LocalHospitalIcon />,
    roles: ['ADMIN'],
  },
  {
    label: 'Consultas',
    doctorLabel: 'Minha Agenda',
    to: paths.appointments,
    icon: <CalendarMonthIcon />,
    roles: ['ADMIN', 'RECEPTIONIST', 'DOCTOR'],
  },
  {
    label: 'Prontuários',
    to: paths.medicalRecords,
    icon: <AssignmentIcon />,
    roles: ['DOCTOR'],
  },
];

function getPageTitle(pathname: string, isDoctor: boolean): string {
  const match = DRAWER_OPTIONS.find(
    (option) => pathname === option.to || pathname.startsWith(`${option.to}/`),
  );
  if (!match) return 'ClinicFly';
  if (isDoctor && match.doctorLabel) return match.doctorLabel;
  return match.label;
}

export function AppLayout() {
  const theme = useTheme();
  const smDown = useMediaQuery(theme.breakpoints.down('sm'));
  const location = useLocation();
  const { user, role, isDoctor, doctorId } = useAuth();
  const { logout } = useLogout();
  const { mode, toggleColorMode } = useColorMode();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const toggleDrawerOpen = () => setIsDrawerOpen((prev) => !prev);

  const visibleOptions = DRAWER_OPTIONS.filter(
    (option) => role && option.roles.includes(role),
  );

  const pageTitle = getPageTitle(location.pathname, isDoctor);

  return (
    <>
      <Drawer
        open={isDrawerOpen}
        variant={smDown ? 'temporary' : 'permanent'}
        onClose={toggleDrawerOpen}
      >
        <Box
          sx={{
            width: theme.spacing(28),
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box
            sx={{
              width: '100%',
              height: theme.spacing(28),
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1,
              px: 2,
            }}
          >
            <Avatar
              sx={{ height: theme.spacing(12), width: theme.spacing(12) }}
            >
              {user?.name?.charAt(0).toUpperCase() ?? 'C'}
            </Avatar>
            <Typography variant="subtitle1" noWrap sx={{ width: '100%', textAlign: 'center' }}>
              {user?.name ?? 'ClinicFly'}
            </Typography>
            {role && (
              <Typography variant="caption" color="text.secondary" noWrap>
                {ROLE_LABELS[role]}
                {isDoctor && !doctorId ? ' (sem vínculo)' : ''}
              </Typography>
            )}
          </Box>
          <Divider />
          <Box sx={{ flex: 1 }}>
            <List component="nav">
              {visibleOptions.map((option) => (
                <ListItemLink
                  key={option.to}
                  icon={option.icon}
                  to={option.to}
                  label={isDoctor && option.doctorLabel ? option.doctorLabel : option.label}
                  onClick={smDown ? toggleDrawerOpen : undefined}
                />
              ))}
            </List>
          </Box>
          <Box>
            <List component="nav">
              <ListItemButton onClick={toggleColorMode}>
                <ListItemIcon>
                  {mode === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
                </ListItemIcon>
                <ListItemText primary="Alternar tema" />
              </ListItemButton>
              <ListItemButton onClick={logout}>
                <ListItemIcon>
                  <LogoutIcon />
                </ListItemIcon>
                <ListItemText primary="Sair" />
              </ListItemButton>
            </List>
          </Box>
        </Box>
      </Drawer>

      <Box
        component="main"
        sx={{
          minHeight: '100vh',
          marginLeft: smDown ? 0 : theme.spacing(28),
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {smDown && (
          <AppBar
            position="sticky"
            color="default"
            elevation={0}
            sx={{ borderBottom: 1, borderColor: 'divider' }}
          >
            <Toolbar>
              <IconButton
                color="inherit"
                edge="start"
                onClick={toggleDrawerOpen}
                aria-label="abrir menu"
                sx={{ mr: 2 }}
              >
                <MenuIcon />
              </IconButton>
              <Typography variant="h6" noWrap component="div">
                {pageTitle}
              </Typography>
            </Toolbar>
          </AppBar>
        )}

        <Box sx={{ flex: 1, p: 3 }}>
          <Outlet />
        </Box>
      </Box>
    </>
  );
}
