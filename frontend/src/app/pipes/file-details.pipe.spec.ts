import { FileDetailsPipe } from './file-details.pipe';

const pipe = new FileDetailsPipe();
const fileOf = (name: string, type: string, size: number) =>
  new File([new Uint8Array(size)], name, { type });

describe('FileDetailsPipe', () => {
  it.each([
    ['labrador.jpg', 'image/jpeg', 'JPG'],
    ['captura.png', 'image/png', 'PNG'],
  ])('indica el formato de %s como %s', (name, type, format) => {
    expect(pipe.transform(fileOf(name, type, 1024))).toBe(`${format} · 1 KB`);
  });

  it('usa la extensión si el tipo no es JPG ni PNG', () => {
    expect(pipe.transform(fileOf('animacion.gif', 'image/gif', 2048))).toBe('GIF · 2 KB');
  });

  it('muestra solo el tamaño si el archivo no tiene tipo ni extensión', () => {
    expect(pipe.transform(fileOf('documento', '', 2048))).toBe('2 KB');
  });

  it.each([
    [188_416, '184 KB'],
    [100, '1 KB'],
    [1536, '2 KB'],
    [1_572_864, '1,5 MB'],
    [2 * 1024 * 1024, '2 MB'],
  ])('expresa %i bytes como %s', (size, text) => {
    expect(pipe.transform(fileOf('foto.png', 'image/png', size))).toBe(`PNG · ${text}`);
  });
});
