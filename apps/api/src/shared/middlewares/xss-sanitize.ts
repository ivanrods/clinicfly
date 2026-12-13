import type { NextFunction, Request, Response } from 'express';
import { filterXSS } from 'xss';

export function sanitizeValue(value: unknown): unknown {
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

export function sanitizeObject(obj: Record<string, unknown>): void {
  for (const key of Object.keys(obj)) {
    obj[key] = sanitizeValue(obj[key]);
  }
}

/**
 * Sanitiza a query string e aplica proteção contra HTTP Parameter Pollution,
 * mantendo apenas o último valor quando a mesma chave aparece mais de uma vez.
 */
export function sanitizeQuery(
  query: Record<string, unknown>,
): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(query)) {
    const singleValue = Array.isArray(value) ? value.at(-1) : value;
    sanitized[key] = sanitizeValue(singleValue);
  }

  return sanitized;
}

export function xssSanitize(req: Request, _res: Response, next: NextFunction) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body);
  }

  if (req.params && typeof req.params === 'object') {
    sanitizeObject(req.params as Record<string, unknown>);
  }

  next();
}
