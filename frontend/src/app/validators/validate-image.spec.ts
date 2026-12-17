import { validateImage } from './validate-image';

const TWO_MEGABYTES = 2_097_152;
const UNSUPPORTED_FORMAT = 'El archivo debe ser una imagen JPG, JPEG o PNG.';

function createFile(name: string, type: string, size = 10): File {
  return new File([new Uint8Array(size)], name, { type });
}

describe('validateImage', () => {
  it.each([
    ['foto.jpg', 'image/jpeg'],
    ['foto.jpeg', 'image/jpeg'],
    ['foto.png', 'image/png'],
    ['FOTO.JPG', 'image/jpeg'],
    ['mi.foto.png', 'image/png'],
  ])('acepta %s', (name, type) => {
    expect(validateImage(createFile(name, type))).toBeNull();
  });

  it('exige un archivo', () => {
    expect(validateImage(null)).toBe('Selecciona una imagen para analizar.');
  });

  it('acepta una imagen de exactamente 2 MB', () => {
    expect(validateImage(createFile('foto.png', 'image/png', TWO_MEGABYTES))).toBeNull();
  });

  it('rechaza una imagen de más de 2 MB', () => {
    expect(validateImage(createFile('foto.png', 'image/png', TWO_MEGABYTES + 1))).toBe(
      'La imagen no puede superar los 2 MB.',
    );
  });

  it.each([
    ['con otra extensión', 'foto.gif', 'image/gif'],
    ['sin extensión', 'png', 'image/png'],
    ['con un tipo que no corresponde a una imagen', 'foto.png', 'application/pdf'],
  ])('rechaza un archivo %s', (_case, name, type) => {
    expect(validateImage(createFile(name, type))).toBe(UNSUPPORTED_FORMAT);
  });

  it('informa del formato antes que del tamaño', () => {
    const file = createFile('video.mp4', 'video/mp4', TWO_MEGABYTES + 1);

    expect(validateImage(file)).toBe(UNSUPPORTED_FORMAT);
  });
});
