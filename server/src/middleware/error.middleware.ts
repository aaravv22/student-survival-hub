import { Request, Response, NextFunction } from 'express';
import { ApiError, buildErrorResponse } from '../lib/api-error';

export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler = (
  err: Error | AppError | ApiError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof ApiError) {
    res.status(err.statusCode).json(buildErrorResponse(err.code, err.message, err.details));
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json(buildErrorResponse('APP_ERROR', err.message));
    return;
  }

  console.error('Unexpected error:', err);
  res.status(500).json(
    buildErrorResponse(
      'INTERNAL_SERVER_ERROR',
      process.env.NODE_ENV === 'production'
        ? 'Internal server error'
        : err.message
    )
  );
};

export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
