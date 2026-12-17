import { AppError } from '../errors/app-error.js';

export function imageRequired(): AppError {
  return new AppError(400, 'IMAGE_REQUIRED', 'Selecciona una imagen para analizar.');
}
