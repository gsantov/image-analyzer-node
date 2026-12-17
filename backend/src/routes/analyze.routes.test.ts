import request from 'supertest';
import { beforeEach, expect, test, vi } from 'vitest';
import { createApp } from '../app.js';
import {
  analysisFailed,
  serviceTimeout,
  serviceUnavailable,
} from '../errors/ai-service.errors.js';
import type { Tag } from '../providers/image-analyzer.js';
import { AnalyzeService } from '../services/analyze.service.js';

const JPEG_IMAGE = Buffer.from([0xff, 0xd8, 0xff, 0x00]);
const PNG_IMAGE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);

const analyzeImage = vi.fn<(image: Buffer) => Promise<Tag[]>>();

beforeEach(() => {
  analyzeImage.mockReset();
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

function postAnalyze() {
  const app = createApp(new AnalyzeService({ analyze: analyzeImage }));
  return request(app).post('/api/analyze');
}

test.each([
  ['jpg', JPEG_IMAGE],
  ['png', PNG_IMAGE],
])('devuelve las etiquetas de una imagen %s', async (extension, image) => {
  const tags = [
    { label: 'Dog', confidence: 0.98 },
    { label: 'Grass', confidence: 0.88 },
  ];
  analyzeImage.mockResolvedValue(tags);

  const response = await postAnalyze().attach('image', image, `foto.${extension}`);

  expect(response.status).toBe(200);
  expect(response.body).toEqual({ tags });
  expect(analyzeImage).toHaveBeenCalledWith(image);
});

test('devuelve una lista vacía si la imagen no tiene etiquetas', async () => {
  analyzeImage.mockResolvedValue([]);

  const response = await postAnalyze().attach('image', JPEG_IMAGE, 'foto.jpg');

  expect(response.status).toBe(200);
  expect(response.body).toEqual({ tags: [] });
});

test.each([
  ['vacía', 'image', Buffer.alloc(0), 400, 'IMAGE_REQUIRED'],
  ['enviada en otro campo', 'foto', JPEG_IMAGE, 400, 'INVALID_REQUEST'],
  ['de más de 2 MB', 'image', Buffer.alloc(2_097_153), 413, 'IMAGE_TOO_LARGE'],
  ['de otro formato', 'image', Buffer.from('GIF89a'), 415, 'UNSUPPORTED_IMAGE_FORMAT'],
])('rechaza una imagen %s sin analizarla', async (_case, field, image, status, code) => {
  const response = await postAnalyze().attach(field, image, 'foto.png');

  expect(response.status).toBe(status);
  expect(response.body.error.code).toBe(code);
  expect(analyzeImage).not.toHaveBeenCalled();
});

test.each([
  [502, 'AI_SERVICE_ERROR', analysisFailed],
  [503, 'AI_SERVICE_UNAVAILABLE', serviceUnavailable],
  [504, 'AI_SERVICE_TIMEOUT', serviceTimeout],
])('responde %i si el proveedor falla con %s', async (status, code, createError) => {
  analyzeImage.mockRejectedValue(createError(new Error('detalle interno')));

  const response = await postAnalyze().attach('image', JPEG_IMAGE, 'foto.jpg');

  expect(response.status).toBe(status);
  expect(response.body.error.code).toBe(code);
  expect(response.text).not.toContain('detalle interno');
});
