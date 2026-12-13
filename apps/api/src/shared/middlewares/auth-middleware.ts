import type { NextFunction, Request, Response } from 'express';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import { isUserRole } from '../auth/roles';
import User from '../database/models/user';
import Doctor from '../database/models/doctor';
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

const authMiddleware = async (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  const [scheme, token] = req.headers.authorization?.split(' ') ?? [];

  if (scheme?.toLowerCase() !== 'bearer' || !token) {
    return next(new AppError('Token não informado', 401));
  }

  let decoded: string | JwtPayload;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET as string);
  } catch {
    return next(new AppError('Token inválido', 401));
  }

  if (!isAuthPayload(decoded)) {
    return next(new AppError('Token inválido', 401));
  }

  const user = await User.findByPk(decoded.id);

  if (!user || user.email !== decoded.email || user.role !== decoded.role) {
    return next(new AppError('Token inválido', 401));
  }

  let doctorId: number | undefined;

  if (user.role === 'DOCTOR') {
    const doctor = await Doctor.findOne({ where: { userId: user.id } });

    if (!doctor) {
      return next(
        new AppError('Usuário médico sem vínculo com cadastro de médico', 403),
      );
    }

    if (!doctor.isActive) {
      return next(new AppError('Médico inativo', 403));
    }

    if (doctor.id !== decoded.doctorId) {
      return next(new AppError('Token inválido', 401));
    }

    doctorId = doctor.id;
  }

  const authUser: AuthUser = {
    id: user.id,
    email: user.email,
    role: user.role,
    ...(doctorId !== undefined ? { doctorId } : {}),
  };

  req.user = authUser;
  return next();
};

export default authMiddleware;
