import type { NextFunction, Request, Response } from 'express';
import type { UserRole } from '../auth/roles';
import { AppError } from '../errors/app-error';

export function authorize(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError('Não autenticado', 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('Acesso negado', 403));
    }

    return next();
  };
}
