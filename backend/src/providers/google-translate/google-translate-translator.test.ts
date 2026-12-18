import { afterEach, expect, test, vi } from 'vitest';
import { GoogleTranslateTranslator } from './google-translate-translator.js';

const fetchMock = vi.spyOn(globalThis, 'fetch');

afterEach(() => {
  fetchMock.mockReset();
});

function translateRespondsWith(translatedTexts: string[]) {
  fetchMock.mockResolvedValue(
    Response.json({ data: { translations: translatedTexts.map((translatedText) => ({ translatedText })) } }),
  );
}

function translate(labels = ['Dog', 'Grass']) {
  return new GoogleTranslateTranslator('clave-de-prueba', 'es').translate(labels);
}

test('devuelve las etiquetas traducidas en el mismo orden', async () => {
  translateRespondsWith(['Perro', 'Césped']);

  expect(await translate(['Dog', 'Grass'])).toEqual(['Perro', 'Césped']);
});

test('pide todas las etiquetas en una sola petición, del inglés al idioma configurado', async () => {
  translateRespondsWith(['Perro', 'Césped']);

  await translate(['Dog', 'Grass']);

  expect(fetchMock).toHaveBeenCalledOnce();
  const [url, options] = fetchMock.mock.calls[0]!;
  expect(url).toBe('https://translation.googleapis.com/language/translate/v2');
  expect(options?.method).toBe('POST');
  expect(JSON.parse(options?.body as string)).toEqual({
    q: ['Dog', 'Grass'],
    source: 'en',
    target: 'es',
    format: 'text',
  });
});

test('envía la API key en una cabecera y no en la URL', async () => {
  translateRespondsWith(['Perro', 'Césped']);

  await translate();

  const [url, options] = fetchMock.mock.calls[0]!;
  expect(new Headers(options?.headers).get('x-goog-api-key')).toBe('clave-de-prueba');
  expect(url).not.toContain('clave-de-prueba');
});

test('no llama a Translation si no hay etiquetas', async () => {
  expect(await translate([])).toEqual([]);
  expect(fetchMock).not.toHaveBeenCalled();
});

test('falla con el código y el motivo si Translation responde con un error HTTP', async () => {
  fetchMock.mockResolvedValue(new Response('API no activada', { status: 403 }));

  await expect(translate()).rejects.toThrow('Translation respondió 403: API no activada');
});

test('falla si no hay conexión con Translation', async () => {
  const cause = new TypeError('fetch failed');
  fetchMock.mockRejectedValue(cause);

  await expect(translate()).rejects.toBe(cause);
});

test.each([
  ['no es JSON', '<html>'],
  ['no es un objeto', 'null'],
  ['no incluye traducciones', '{"data":{}}'],
  ['tiene menos traducciones que etiquetas', '{"data":{"translations":[{"translatedText":"Perro"}]}}'],
  ['tiene traducciones incompletas', '{"data":{"translations":[{"translatedText":"Perro"},{}]}}'],
  ['tiene traducciones nulas', '{"data":{"translations":[null,null]}}'],
])('falla si la respuesta %s', async (_case, body) => {
  fetchMock.mockResolvedValue(new Response(body));

  await expect(translate()).rejects.toThrow('Translation devolvió una respuesta no válida');
});

test('abandona la espera si Translation no responde a tiempo', async () => {
  fetchMock.mockImplementation(
    (_url, options) =>
      new Promise((_resolve, reject) => {
        options?.signal?.addEventListener('abort', () => reject(options.signal?.reason));
      }),
  );
  const translator = new GoogleTranslateTranslator('clave-de-prueba', 'es', 10);

  await expect(translator.translate(['Dog'])).rejects.toMatchObject({ name: 'TimeoutError' });
}, 1000);
