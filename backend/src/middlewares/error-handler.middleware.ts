import type { ErrorRequestHandler } from 'express';
import { AppError } from '../errors/app-error.js';

/**
 * Convierte cualquier error en `{ error: { code, message } }`. Los que no son `AppError` se
 * responden como `INTERNAL_ERROR`, sin mostrar sus detalles. Solo se registran los 5xx.
 */
// Express solo reconoce un manejador de errores si declara los cuatro parámetros.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, _next) => {
  const { status, code, message, cause } = toAppError(error);

  if (status >= 500) console.error(code, cause);

  response.status(status).json({ error: { code, message } });
};

function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;

  return new AppError(500, 'INTERNAL_ERROR', 'Ocurrió un error inesperado. Inténtalo de nuevo.', {
    cause: error,
  });
}
