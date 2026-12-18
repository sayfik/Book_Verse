import type { NextFunction, Request, Response } from 'express';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateLocalizedField(
  obj: unknown,
  fieldName: string,
  maxLength: number
): string[] {
  const errors: string[] = [];
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return [`${fieldName} must be a multilingual object with en, ru, and uz strings.`];
  }
  const map = obj as Record<string, unknown>;
  for (const lang of ['en', 'ru', 'uz']) {
    const val = map[lang];
    if (typeof val !== 'string' || val.trim().length === 0) {
      errors.push(`${fieldName}.${lang} is required.`);
    } else if (val.length > maxLength) {
      errors.push(`${fieldName}.${lang} exceeds maximum length of ${maxLength}.`);
    }
  }
  return errors;
}

export function validateBody(validator: (body: Record<string, unknown>) => ValidationResult) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      res.status(400).json({ error: 'Request body must be a JSON object.' });
      return;
    }
    const result = validator(req.body as Record<string, unknown>);
    if (!result.valid) {
      res.status(400).json({ error: 'Validation failed.', details: result.errors });
      return;
    }
    next();
  };
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const message =
    err instanceof Error ? err.message : 'An unexpected server error occurred.';
  const status =
    typeof err === 'object' &&
    err !== null &&
    'status' in err &&
    typeof (err as { status: unknown }).status === 'number'
      ? (err as { status: number }).status
      : 500;

  if (status >= 500) {
    console.error('[BookVerse API Error]', message);
  }

  res.status(status).json({
    error: status >= 500 ? 'Internal server error.' : message,
  });
}
