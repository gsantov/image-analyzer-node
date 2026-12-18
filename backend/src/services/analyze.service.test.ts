import { afterEach, expect, test, vi } from 'vitest';
import type { ImageAnalyzer, Tag } from '../providers/image-analyzer.js';
import type { LabelTranslator } from '../providers/label-translator.js';
import { AnalyzeService } from './analyze.service.js';

const JPEG_IMAGE = Buffer.from([0xff, 0xd8, 0xff, 0x00]);

class FakeImageAnalyzer implements ImageAnalyzer {
  readonly analyzedImages: Buffer[] = [];

  constructor(private readonly result: Tag[] | Error = []) {}

  async analyze(image: Buffer): Promise<Tag[]> {
    this.analyzedImages.push(image);
    if (this.result instanceof Error) throw this.result;
    return this.result;
  }
}

class FakeLabelTranslator implements LabelTranslator {
  readonly translatedLabels: string[][] = [];

  constructor(private readonly result: Record<string, string> | Error) {}

  async translate(labels: string[]): Promise<string[]> {
    this.translatedLabels.push(labels);
    if (this.result instanceof Error) throw this.result;
    const translations = this.result;
    return labels.map((label) => translations[label] ?? label);
  }
}

const consoleErrorMock = vi.spyOn(console, 'error').mockImplementation(() => {});

afterEach(() => {
  consoleErrorMock.mockClear();
});

test('devuelve las etiquetas de una imagen válida', async () => {
  const tags = [{ label: 'Dog', confidence: 0.98 }];
  const imageAnalyzer = new FakeImageAnalyzer(tags);

  expect(await new AnalyzeService(imageAnalyzer).analyze(JPEG_IMAGE)).toEqual(tags);
  expect(imageAnalyzer.analyzedImages).toEqual([JPEG_IMAGE]);
});

test.each([
  ['vacía', Buffer.alloc(0), 'IMAGE_REQUIRED'],
  ['de otro formato', Buffer.from('GIF89a'), 'UNSUPPORTED_IMAGE_FORMAT'],
])('rechaza una imagen %s sin llamar al proveedor', async (_case, image, code) => {
  const imageAnalyzer = new FakeImageAnalyzer();

  await expect(new AnalyzeService(imageAnalyzer).analyze(image)).rejects.toMatchObject({ code });
  expect(imageAnalyzer.analyzedImages).toEqual([]);
});

test('conserva el error del proveedor', async () => {
  const error = new Error('fallo del proveedor');
  const service = new AnalyzeService(new FakeImageAnalyzer(error));

  await expect(service.analyze(JPEG_IMAGE)).rejects.toBe(error);
});

const VISION_TAGS = [
  { label: 'Dog', confidence: 0.98 },
  { label: 'Grass', confidence: 0.88 },
];

test('traduce las etiquetas si recibe un traductor, y conserva su orden y su confianza', async () => {
  const translator = new FakeLabelTranslator({ Dog: 'Perro', Grass: 'Césped' });
  const service = new AnalyzeService(new FakeImageAnalyzer(VISION_TAGS), translator);

  expect(await service.analyze(JPEG_IMAGE)).toEqual([
    { label: 'Perro', confidence: 0.98 },
    { label: 'Césped', confidence: 0.88 },
  ]);
  expect(translator.translatedLabels).toEqual([['Dog', 'Grass']]);
});

test('devuelve las etiquetas sin traducir y registra el error si la traducción falla', async () => {
  const error = new Error('Translation respondió 403');
  const service = new AnalyzeService(new FakeImageAnalyzer(VISION_TAGS), new FakeLabelTranslator(error));

  expect(await service.analyze(JPEG_IMAGE)).toEqual(VISION_TAGS);
  expect(consoleErrorMock).toHaveBeenCalledWith(expect.any(String), error);
});

test('no llama al traductor si no hay etiquetas', async () => {
  const translator = new FakeLabelTranslator({});
  const service = new AnalyzeService(new FakeImageAnalyzer([]), translator);

  expect(await service.analyze(JPEG_IMAGE)).toEqual([]);
  expect(translator.translatedLabels).toEqual([]);
});
