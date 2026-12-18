import { describe, expect, test } from 'vitest';
import { loadConfig } from './config.js';

const GOOGLE_VISION_API_KEY = 'clave-de-prueba';

describe('loadConfig', () => {
  test('lee la API key y el puerto de las variables de entorno', () => {
    const config = loadConfig({ GOOGLE_VISION_API_KEY, PORT: '4000' });

    expect(config).toMatchObject({ googleVisionApiKey: 'clave-de-prueba', port: 4000 });
  });

  test.each([undefined, ''])('usa el puerto 3000 si PORT es %j', (PORT) => {
    expect(loadConfig({ GOOGLE_VISION_API_KEY, PORT }).port).toBe(3000);
  });

  test.each([undefined, '', '   '])('exige la API key si su valor es %j', (apiKey) => {
    expect(() => loadConfig({ GOOGLE_VISION_API_KEY: apiKey })).toThrow('GOOGLE_VISION_API_KEY');
  });

  test.each(['abc', '0', '65536', '80.5'])('rechaza el puerto no válido %j', (PORT) => {
    expect(() => loadConfig({ GOOGLE_VISION_API_KEY, PORT })).toThrow('PORT');
  });

  test.each([undefined, '', 'en'])('deja las etiquetas en inglés si LABELS_LANGUAGE es %j', (LABELS_LANGUAGE) => {
    expect(loadConfig({ GOOGLE_VISION_API_KEY, LABELS_LANGUAGE }).labelsLanguage).toBe('en');
  });

  test('pide las etiquetas en español si LABELS_LANGUAGE es "es"', () => {
    expect(loadConfig({ GOOGLE_VISION_API_KEY, LABELS_LANGUAGE: 'es' }).labelsLanguage).toBe('es');
  });

  test.each(['fr', 'ES', 'español'])('rechaza el idioma no admitido %j', (LABELS_LANGUAGE) => {
    expect(() => loadConfig({ GOOGLE_VISION_API_KEY, LABELS_LANGUAGE })).toThrow('LABELS_LANGUAGE');
  });

  test('lee la API key de Translation si se indica', () => {
    const config = loadConfig({ GOOGLE_VISION_API_KEY, GOOGLE_TRANSLATE_API_KEY: ' clave-translate ' });

    expect(config.googleTranslateApiKey).toBe('clave-translate');
  });

  test.each([undefined, '', '   '])(
    'usa la API key de Vision para Translation si GOOGLE_TRANSLATE_API_KEY es %j',
    (GOOGLE_TRANSLATE_API_KEY) => {
      const config = loadConfig({ GOOGLE_VISION_API_KEY, GOOGLE_TRANSLATE_API_KEY });

      expect(config.googleTranslateApiKey).toBe('clave-de-prueba');
    },
  );
});
