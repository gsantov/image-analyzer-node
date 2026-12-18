import request from 'supertest';
import { expect, test } from 'vitest';
import { AnalyzeService } from './services/analyze.service.js';
import { createApp } from './app.js';

const app = createApp(new AnalyzeService({ analyze: async () => [] }));

test('no revela que el servidor usa Express', async () => {
  const response = await request(app).get('/');

  expect(response.headers).not.toHaveProperty('x-powered-by');
});

test('responde con el formato estándar si la ruta no existe', async () => {
  const response = await request(app).get('/no-existe');

  expect(response.status).toBe(404);
  expect(response.body).toEqual({
    error: { code: 'NOT_FOUND', message: 'El recurso solicitado no existe.' },
  });
});
