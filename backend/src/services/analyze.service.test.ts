import { expect, test } from 'vitest';
import type { ImageAnalyzer, Tag } from '../providers/image-analyzer.js';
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
