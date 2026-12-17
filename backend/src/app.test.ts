import request from 'supertest';
import { expect, test } from 'vitest';
import { createApp } from './app.js';

test('no revela que el servidor usa Express', async () => {
  const response = await request(createApp()).get('/');

  expect(response.headers).not.toHaveProperty('x-powered-by');
});

test('responde con el formato estándar si la ruta no existe', async () => {
  const response = await request(createApp()).get('/no-existe');

  expect(response.status).toBe(404);
  expect(response.body).toEqual({
    error: { code: 'NOT_FOUND', message: 'El recurso solicitado no existe.' },
  });
});
