import type { UserRole } from '../lib/token-storage';
import { paths } from './paths';

export const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: 'Administrador',
  RECEPTIONIST: 'Recepcionista',
  DOCTOR: 'Médico',
};

export function getDefaultPathForRole(role: UserRole): string {
  switch (role) {
    case 'ADMIN':
      return paths.users;
    case 'RECEPTIONIST':
      return paths.patients;
    case 'DOCTOR':
      return paths.appointments;
    default: {
      const _exhaustive: never = role;
      void _exhaustive;
      return paths.home;
    }
  }
}

const ROUTE_RULES: Array<{ prefix: string; roles: readonly UserRole[] }> = [
  { prefix: paths.users, roles: ['ADMIN'] },
  { prefix: paths.patients, roles: ['ADMIN', 'RECEPTIONIST', 'DOCTOR'] },
  { prefix: paths.doctors, roles: ['ADMIN'] },
  { prefix: paths.appointments, roles: ['ADMIN', 'RECEPTIONIST', 'DOCTOR'] },
  { prefix: paths.medicalRecords, roles: ['DOCTOR'] },
];

export function canRoleAccessPath(role: UserRole, pathname: string): boolean {
  const rule = ROUTE_RULES.find(
    ({ prefix }) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  if (!rule) {
    return true;
  }

  return rule.roles.includes(role);
}

export function getRedirectPathForRole(
  role: UserRole,
  fromPath?: string | null,
): string {
  if (fromPath && canRoleAccessPath(role, fromPath)) {
    return fromPath;
  }

  return getDefaultPathForRole(role);
}
