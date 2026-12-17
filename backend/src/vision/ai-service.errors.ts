import { AppError } from '../errors/app-error.js';

export function analysisFailed(cause: unknown): AppError {
  return new AppError(502, 'AI_SERVICE_ERROR', 'No se pudo analizar la imagen.', { cause });
}

export function serviceUnavailable(cause: unknown): AppError {
  return new AppError(
    503,
    'AI_SERVICE_UNAVAILABLE',
    'El servicio de análisis no está disponible. Inténtalo más tarde.',
    { cause },
  );
}

export function serviceTimeout(cause: unknown): AppError {
  return new AppError(
    504,
    'AI_SERVICE_TIMEOUT',
    'El análisis tardó demasiado. Inténtalo de nuevo.',
    { cause },
  );
}
