import type { NextFunction, Request, Response } from 'express';
import { filterXSS } from 'xss';

function sanitizeValue(value: unknown): unknown {
  if (typeof value === 'string') {
    return filterXSS(value);
  }

  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }

  if (value !== null && typeof value === 'object') {
    sanitizeObject(value as Record<string, unknown>);
    return value;
  }

  return value;
}

function sanitizeObject(obj: Record<string, unknown>): void {
  for (const key of Object.keys(obj)) {
    obj[key] = sanitizeValue(obj[key]);
  }
}

export function xssSanitize(req: Request, _res: Response, next: NextFunction) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body);
  }

  if (req.params && typeof req.params === 'object') {
    sanitizeObject(req.params as Record<string, unknown>);
  }

  if (req.query && typeof req.query === 'object') {
    sanitizeObject(req.query as Record<string, unknown>);
  }

  next();
}
