import { expect, test } from 'vitest';
import { validateImage } from './validate-image.js';

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG_SIGNATURE = [0xff, 0xd8, 0xff];

test.each([
  ['PNG', PNG_SIGNATURE],
  ['JPEG', JPEG_SIGNATURE],
])('acepta una imagen %s', (_format, signature) => {
  const image = Buffer.from([...signature, 0x00, 0x01]);

  expect(() => validateImage(image)).not.toThrow();
});

test('rechaza un archivo vacío como si faltara la imagen', () => {
  expect(() => validateImage(Buffer.alloc(0))).toThrow(
    expect.objectContaining({
      status: 400,
      code: 'IMAGE_REQUIRED',
      message: 'Selecciona una imagen para analizar.',
    }),
  );
});

test.each([
  ['un GIF', Buffer.from('GIF89a')],
  ['un texto', Buffer.from('no es una imagen')],
  ['una firma PNG incompleta', Buffer.from(PNG_SIGNATURE.slice(0, 4))],
  ['una firma que no está al principio', Buffer.from([0x00, ...JPEG_SIGNATURE])],
])('rechaza %s', (_case, content) => {
  expect(() => validateImage(content)).toThrow(
    expect.objectContaining({
      status: 415,
      code: 'UNSUPPORTED_IMAGE_FORMAT',
      message: 'El archivo debe ser una imagen JPG, JPEG o PNG.',
    }),
  );
});
