import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { UniqueConstraintError } from 'sequelize';
import { AppError } from '../errors/app-error';

interface HttpError {
  status?: unknown;
  statusCode?: unknown;
  type?: unknown;
}

function getHttpError(err: unknown): { status: number; type?: string } | null {
  if (typeof err !== 'object' || err === null) {
    return null;
  }

  const candidate = err as HttpError;
  const status =
    typeof candidate.status === 'number'
      ? candidate.status
      : typeof candidate.statusCode === 'number'
        ? candidate.statusCode
        : null;

  if (status === null) {
    return null;
  }

  return {
    status,
    ...(typeof candidate.type === 'string' ? { type: candidate.type } : {}),
  };
}

export function errorMiddleware(
  err: unknown,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ message: err.message });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      message: 'Dados inválidos',
      errors: err.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    });
  }

  if (err instanceof UniqueConstraintError) {
    return res.status(409).json({ message: 'Registro já cadastrado' });
  }

  // Erros do body-parser (JSON inválido, payload grande etc.)
  const httpError = getHttpError(err);

  if (httpError && httpError.status >= 400 && httpError.status < 500) {
    if (httpError.type === 'entity.too.large') {
      return res.status(413).json({ message: 'Requisição muito grande' });
    }

    if (httpError.type === 'entity.parse.failed') {
      return res.status(400).json({ message: 'JSON inválido' });
    }

    return res
      .status(httpError.status)
      .json({ message: 'Requisição inválida' });
  }

  console.error(err);
  return res.status(500).json({ message: 'Erro interno do servidor' });
}
