import request from 'supertest';
import { expect, test } from 'vitest';
import { createApp } from './app.js';

test('no revela que el servidor usa Express', async () => {
  const response = await request(createApp()).get('/');

  expect(response.headers).not.toHaveProperty('x-powered-by');
});
