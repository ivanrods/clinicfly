import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/app-error';

export function requireDoctorProfile(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  if (req.user?.role !== 'DOCTOR' || req.user.doctorId === undefined) {
    return next(
      new AppError(
        'Usuário médico sem vínculo com cadastro de médico',
        403,
      ),
    );
  }

  return next();
}
