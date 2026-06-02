import { Response } from 'express';
import { ZodError } from 'zod';

type ApiErrorBody = {
  status: 'error';
  error: {
    code: string;
    message: string;
    details?: Array<{
      field: string;
      message: string;
    }>;
  };
};

export class ApiError extends Error {
  statusCode: number;
  code: string;
  details?: ApiErrorBody['error']['details'];

  constructor(statusCode: number, code: string, message: string, details?: ApiErrorBody['error']['details']) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export const buildErrorResponse = (
  code: string,
  message: string,
  details?: ApiErrorBody['error']['details']
): ApiErrorBody => ({
  status: 'error',
  error: {
    code,
    message,
    ...(details ? { details } : {}),
  },
});

export const sendApiError = (
  res: Response,
  statusCode: number,
  code: string,
  message: string,
  details?: ApiErrorBody['error']['details']
): void => {
  res.status(statusCode).json(buildErrorResponse(code, message, details));
};

export const toApiError = (error: unknown, fallbackMessage: string): ApiError => {
  if (error instanceof ApiError) {
    return error;
  }

  if (error instanceof ZodError) {
    return new ApiError(
      400,
      'VALIDATION_ERROR',
      'Request validation failed',
      error.issues.map((issue) => ({
        field: issue.path.join('.') || 'root',
        message: issue.message,
      }))
    );
  }

  const message = error instanceof Error ? error.message : fallbackMessage;
  return new ApiError(500, 'INTERNAL_SERVER_ERROR', message);
};
