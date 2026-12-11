import type { ReactNode } from 'react';
import {
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import { Link as RouterLink, useLocation } from 'react-router-dom';

interface ListItemLinkProps {
  icon: ReactNode;
  label: string;
  to: string;
  onClick?: () => void;
}

function isActivePath(pathname: string, to: string): boolean {
  return pathname === to || pathname.startsWith(`${to}/`);
}

export function ListItemLink({ icon, label, to, onClick }: ListItemLinkProps) {
  const location = useLocation();
  const active = isActivePath(location.pathname, to);

  return (
    <ListItemButton
      component={RouterLink}
      to={to}
      onClick={onClick}
      selected={active}
    >
      <ListItemIcon>{icon}</ListItemIcon>
      <ListItemText primary={label} />
    </ListItemButton>
  );
}
