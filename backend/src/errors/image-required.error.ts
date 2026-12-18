import { AppError } from './app-error.js';

/** La petición no trae imagen o el archivo está vacío. */
export function imageRequired(): AppError {
  return new AppError(400, 'IMAGE_REQUIRED', 'Selecciona una imagen para analizar.');
}
