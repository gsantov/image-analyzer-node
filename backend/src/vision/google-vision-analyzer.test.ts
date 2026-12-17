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

const unavailable = {
  status: 503,
  code: 'AI_SERVICE_UNAVAILABLE',
  message: 'El servicio de análisis no está disponible. Inténtalo más tarde.',
};
const failed = {
  status: 502,
  code: 'AI_SERVICE_ERROR',
  message: 'No se pudo analizar la imagen.',
};

test('informa de que el servicio no está disponible si no hay conexión', async () => {
  const cause = new TypeError('fetch failed');
  fetchMock.mockRejectedValue(cause);

  await expect(analyze()).rejects.toMatchObject({ ...unavailable, cause });
});

test.each([
  ['cuota agotada', 429, unavailable],
  ['fallo interno de Vision', 500, unavailable],
  ['Vision fuera de servicio', 503, unavailable],
  ['petición rechazada', 400, failed],
  ['API key sin permiso', 403, failed],
])('convierte el error HTTP por %s (%i)', async (_case, status, expected) => {
  fetchMock.mockResolvedValue(new Response('motivo de Google', { status }));

  await expect(analyze()).rejects.toMatchObject({
    ...expected,
    cause: new Error(`Vision respondió ${status}: motivo de Google`),
  });
});

test('falla si Vision informa de un error en la imagen', async () => {
  visionRespondsWith({ error: { code: 3, message: 'Bad image data.' } });

  await expect(analyze()).rejects.toMatchObject({
    ...failed,
    cause: new Error('Vision no pudo procesar la imagen: Bad image data.'),
  });
});

test.each([
  ['no es JSON', '<html>'],
  ['no es un objeto', 'null'],
  ['no incluye resultados', '{}'],
  ['tiene una lista de resultados vacía', '{"responses":[]}'],
  ['tiene etiquetas incompletas', '{"responses":[{"labelAnnotations":[{"score":0.9}]}]}'],
])('falla si la respuesta %s', async (_case, body) => {
  fetchMock.mockResolvedValue(new Response(body));

  await expect(analyze()).rejects.toMatchObject(failed);
});

test('abandona la espera si Vision no responde a tiempo', async () => {
  fetchMock.mockImplementation(
    (_url, options) =>
      new Promise((_resolve, reject) => {
        options?.signal?.addEventListener('abort', () => reject(options.signal?.reason));
      }),
  );
  const analyzer = new GoogleVisionAnalyzer('clave-de-prueba', 10);

  await expect(analyzer.analyze(Buffer.from('imagen'))).rejects.toMatchObject({
    status: 504,
    code: 'AI_SERVICE_TIMEOUT',
    message: 'El análisis tardó demasiado. Inténtalo de nuevo.',
  });
}, 1000);
