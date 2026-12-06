const TOKEN_KEY = 'clinicfly.auth.token';
const USER_KEY = 'clinicfly.auth.user';

export type UserRole = 'ADMIN' | 'RECEPTIONIST' | 'DOCTOR';

export const USER_ROLES = ['ADMIN', 'RECEPTIONIST', 'DOCTOR'] as const;

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  doctorId?: number | null;
}

export interface AuthSession {
  token: string;
  user: SessionUser;
}

function isUserRole(value: unknown): value is UserRole {
  return (
    typeof value === 'string' &&
    (USER_ROLES as readonly string[]).includes(value)
  );
}

function isSessionUser(value: unknown): value is SessionUser {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const user = value as Record<string, unknown>;
  const doctorId = user.doctorId;
  const hasValidDoctorId =
    doctorId === undefined || doctorId === null || typeof doctorId === 'number';

  return (
    typeof user.id === 'number' &&
    typeof user.name === 'string' &&
    typeof user.email === 'string' &&
    isUserRole(user.role) &&
    hasValidDoctorId
  );
}

function readUser(): SessionUser | null {
  const raw = localStorage.getItem(USER_KEY);

  if (!raw) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(raw);

    if (!isSessionUser(parsed)) {
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(TOKEN_KEY);
      return null;
    }

    return parsed;
  } catch {
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
    return null;
  }
}

export const tokenStorage = {
  get: (): string | null => {
    return localStorage.getItem(TOKEN_KEY);
  },
  set: (token: string): void => {
    localStorage.setItem(TOKEN_KEY, token);
  },
  getUser: (): SessionUser | null => {
    return readUser();
  },
  setUser: (user: SessionUser): void => {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  getSession: (): AuthSession | null => {
    const token = localStorage.getItem(TOKEN_KEY);
    const user = readUser();

    if (!token || !user) {
      return null;
    }

    return { token, user };
  },
  setSession: (session: AuthSession): void => {
    localStorage.setItem(TOKEN_KEY, session.token);
    localStorage.setItem(USER_KEY, JSON.stringify(session.user));
  },
  clear: (): void => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
};
