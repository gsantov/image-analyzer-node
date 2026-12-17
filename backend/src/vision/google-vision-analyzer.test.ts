import { afterEach, expect, test, vi } from 'vitest';
import { GoogleVisionAnalyzer } from './google-vision-analyzer.js';

const fetchMock = vi.spyOn(globalThis, 'fetch');

afterEach(() => {
  fetchMock.mockReset();
});

function visionRespondsWith(imageResponse: object) {
  fetchMock.mockResolvedValue(Response.json({ responses: [imageResponse] }));
}

function analyze(image = Buffer.from('imagen')) {
  return new GoogleVisionAnalyzer('clave-de-prueba').analyze(image);
}

test('convierte las etiquetas de Vision y conserva su orden', async () => {
  visionRespondsWith({
    labelAnnotations: [
      { mid: '/m/0bt9lr', description: 'Dog', score: 0.98, topicality: 0.5 },
      { mid: '/m/08t9c_', description: 'Grass', score: 0.88, topicality: 0.7 },
    ],
  });

  expect(await analyze()).toEqual([
    { label: 'Dog', confidence: 0.98 },
    { label: 'Grass', confidence: 0.88 },
  ]);
});

test('devuelve una lista vacía si Vision no encuentra etiquetas', async () => {
  visionRespondsWith({});

  expect(await analyze()).toEqual([]);
});

test('pide a Vision las etiquetas de la imagen en base64', async () => {
  visionRespondsWith({});

  await analyze(Buffer.from('imagen'));

  const [url, options] = fetchMock.mock.calls[0]!;
  expect(url).toBe('https://vision.googleapis.com/v1/images:annotate');
  expect(options?.method).toBe('POST');
  expect(JSON.parse(options?.body as string)).toEqual({
    requests: [{ image: { content: 'aW1hZ2Vu' }, features: [{ type: 'LABEL_DETECTION' }] }],
  });
});

test('envía la API key en una cabecera y no en la URL', async () => {
  visionRespondsWith({});

  await analyze();

  const [url, options] = fetchMock.mock.calls[0]!;
  expect(new Headers(options?.headers).get('x-goog-api-key')).toBe('clave-de-prueba');
  expect(url).not.toContain('clave-de-prueba');
});
