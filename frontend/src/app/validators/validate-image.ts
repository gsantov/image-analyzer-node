const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const ALLOWED_EXTENSION = /\.(jpe?g|png)$/i;
const ALLOWED_TYPES = ['image/jpeg', 'image/png'];

/** Devuelve el mensaje para el usuario si el archivo no es válido, o `null` si lo es. */
export function validateImage(file: File | null): string | null {
  if (!file) return 'Selecciona una imagen para analizar.';

  if (!ALLOWED_EXTENSION.test(file.name) || !ALLOWED_TYPES.includes(file.type)) {
    return 'El archivo debe ser una imagen JPG, JPEG o PNG.';
  }

  if (file.size > MAX_IMAGE_BYTES) return 'La imagen no puede superar los 2 MB.';

  return null;
}
