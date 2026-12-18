import type { RequestHandler } from 'express';
import multer, { MulterError } from 'multer';
import { AppError } from '../errors/app-error.js';
import { imageRequired } from '../errors/image-required.error.js';

const IMAGE_FIELD = 'image';
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

const parseImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1, fields: 0 },
}).single(IMAGE_FIELD);

/**
 * Deja en `request.file` la imagen recibida, en memoria. Rechaza las peticiones sin imagen, de
 * más de 2 MB o mal formadas. El contenido lo comprueba después `AnalyzeService`.
 */
export const uploadImage: RequestHandler = (request, response, next) => {
  if (!request.is('multipart/form-data')) throw invalidRequest();

  parseImage(request, response, (error: unknown) => {
    if (error) return next(toAppError(error));
    if (!request.file) return next(imageRequired());
    next();
  });
};

function toAppError(error: unknown): AppError {
  if (error instanceof MulterError && error.code === 'LIMIT_FILE_SIZE') {
    return new AppError(413, 'IMAGE_TOO_LARGE', 'La imagen no puede superar los 2 MB.');
  }
  return invalidRequest(error);
}

function invalidRequest(cause?: unknown): AppError {
  return new AppError(400, 'INVALID_REQUEST', 'La solicitud no es válida.', { cause });
}
