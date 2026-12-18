import { AppError } from './app-error.js';

/** El proveedor rechazó la petición o la imagen, o respondió algo no válido. */
export function analysisFailed(cause: unknown): AppError {
  return new AppError(502, 'AI_SERVICE_ERROR', 'No se pudo analizar la imagen.', { cause });
}

/** No hay conexión con el proveedor, falló o se agotó la cuota. */
export function serviceUnavailable(cause: unknown): AppError {
  return new AppError(
    503,
    'AI_SERVICE_UNAVAILABLE',
    'El servicio de análisis no está disponible. Inténtalo más tarde.',
    { cause },
  );
}

/** El proveedor superó el tiempo máximo de espera. */
export function serviceTimeout(cause: unknown): AppError {
  return new AppError(
    504,
    'AI_SERVICE_TIMEOUT',
    'El análisis tardó demasiado. Inténtalo de nuevo.',
    { cause },
  );
}
