import { AppError } from '../errors/app-error.js';
import { imageRequired } from '../errors/image-required.error.js';

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const JPEG_SIGNATURE = Buffer.from([0xff, 0xd8, 0xff]);

/** Comprueba el contenido, porque el nombre y el tipo declarados pueden ser falsos. */
export function validateImage(image: Buffer): void {
  if (image.length === 0) throw imageRequired();

  if (!startsWith(image, PNG_SIGNATURE) && !startsWith(image, JPEG_SIGNATURE)) {
    throw new AppError(
      415,
      'UNSUPPORTED_IMAGE_FORMAT',
      'El archivo debe ser una imagen JPG, JPEG o PNG.',
    );
  }
}

function startsWith(image: Buffer, signature: Buffer): boolean {
  return image.subarray(0, signature.length).equals(signature);
}
