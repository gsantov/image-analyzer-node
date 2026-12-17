import express from 'express';
import request from 'supertest';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { AppError } from '../errors/app-error.js';
import { errorHandler } from './error-handler.middleware.js';

const log = vi.spyOn(console, 'error');

beforeEach(() => {
  log.mockImplementation(() => undefined);
});

afterEach(() => {
  log.mockReset();
});

function requestThatFailsWith(error: unknown) {
  const app = express();
  app.get('/', () => {
    throw error;
  });
  app.use(errorHandler);
  return request(app).get('/');
}

test('responde con el estado, el código y el mensaje de un error previsto', async () => {
  const response = await requestThatFailsWith(
    new AppError(413, 'IMAGE_TOO_LARGE', 'La imagen no puede superar los 2 MB.'),
  );

  expect(response.status).toBe(413);
  expect(response.body).toEqual({
    error: { code: 'IMAGE_TOO_LARGE', message: 'La imagen no puede superar los 2 MB.' },
  });
});

test('oculta los detalles de un error no previsto', async () => {
  const response = await requestThatFailsWith(new Error('detalle interno'));

  expect(response.status).toBe(500);
  expect(response.body).toEqual({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Ocurrió un error inesperado. Inténtalo de nuevo.',
    },
  });
});

test('registra el código y la causa técnica de los errores 5xx', async () => {
  const cause = new Error('sin conexión');

  await requestThatFailsWith(new AppError(503, 'AI_SERVICE_UNAVAILABLE', 'No disponible.', { cause }));

  expect(log).toHaveBeenCalledWith('AI_SERVICE_UNAVAILABLE', cause);
});

test('registra el error original cuando no estaba previsto', async () => {
  const error = new Error('detalle interno');

  await requestThatFailsWith(error);

  expect(log).toHaveBeenCalledWith('INTERNAL_ERROR', error);
});

test('no registra los errores 4xx', async () => {
  const response = await requestThatFailsWith(new AppError(400, 'INVALID_REQUEST', 'No válida.'));

  expect(response.status).toBe(400);
  expect(log).not.toHaveBeenCalled();
});
