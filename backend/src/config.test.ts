import { describe, expect, test } from 'vitest';
import { loadConfig } from './config.js';

const GOOGLE_VISION_API_KEY = 'clave-de-prueba';

describe('loadConfig', () => {
  test('lee la API key y el puerto de las variables de entorno', () => {
    const config = loadConfig({ GOOGLE_VISION_API_KEY, PORT: '4000' });

    expect(config).toEqual({ googleVisionApiKey: 'clave-de-prueba', port: 4000 });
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
});
