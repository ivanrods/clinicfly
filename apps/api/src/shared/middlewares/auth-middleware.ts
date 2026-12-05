import type { NextFunction, Request, Response } from 'express';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import { isUserRole } from '../auth/roles';
import { AppError } from '../errors/app-error';
import type { AuthUser } from '../types/auth';

type AuthPayload = JwtPayload & AuthUser;

function isAuthPayload(payload: string | JwtPayload): payload is AuthPayload {
  if (typeof payload === 'string') {
    return false;
  }

  return (
    typeof payload.id === 'number' &&
    typeof payload.email === 'string' &&
    isUserRole(payload.role) &&
    (payload.doctorId === undefined || typeof payload.doctorId === 'number')
  );
}

const authMiddleware = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return next(new AppError('No token provided', 401));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string);

    if (!isAuthPayload(decoded)) {
      return next(new AppError('Invalid token', 401));
    }

    const authUser: AuthUser = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
      ...(typeof decoded.doctorId === 'number'
        ? { doctorId: decoded.doctorId }
        : {}),
    };

    req.user = authUser;
    next();
  } catch {
    return next(new AppError('Invalid token', 401));
  }
};

export default authMiddleware;
