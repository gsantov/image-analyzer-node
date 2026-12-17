import express from 'express';
import request from 'supertest';
import { expect, test } from 'vitest';
import { errorHandler } from '../errors/error-handler.middleware.js';
import { uploadImage } from './upload-image.middleware.js';

const TWO_MEGABYTES = 2_097_152;

function post() {
  const app = express();
  app.post('/', uploadImage, (req, res) => {
    res.json({ size: req.file?.buffer.length });
  });
  app.use(errorHandler);
  return request(app).post('/');
}

test('entrega en memoria el contenido de la imagen', async () => {
  const response = await post().attach('image', Buffer.from('contenido'), 'foto.png');

  expect(response.status).toBe(200);
  expect(response.body).toEqual({ size: 9 });
});

test('acepta una imagen de exactamente 2 MB', async () => {
  const response = await post().attach('image', Buffer.alloc(TWO_MEGABYTES), 'foto.png');

  expect(response.status).toBe(200);
  expect(response.body).toEqual({ size: TWO_MEGABYTES });
});

test('rechaza una imagen de más de 2 MB', async () => {
  const response = await post().attach('image', Buffer.alloc(TWO_MEGABYTES + 1), 'foto.png');

  expect(response.status).toBe(413);
  expect(response.body).toEqual({
    error: { code: 'IMAGE_TOO_LARGE', message: 'La imagen no puede superar los 2 MB.' },
  });
});

test('exige una imagen', async () => {
  const response = await post()
    .set('Content-Type', 'multipart/form-data; boundary=limite')
    .send('--limite--\r\n');

  expect(response.status).toBe(400);
  expect(response.body).toEqual({
    error: { code: 'IMAGE_REQUIRED', message: 'Selecciona una imagen para analizar.' },
  });
});

const imageContent = Buffer.from('contenido');

test.each([
  ['no es multipart', () => post().send({ image: 'foto.png' })],
  ['usa otro campo de archivo', () => post().attach('foto', imageContent, 'foto.png')],
  [
    'contiene varias imágenes',
    () => post().attach('image', imageContent, 'a.png').attach('image', imageContent, 'b.png'),
  ],
  ['envía la imagen como texto', () => post().field('image', 'foto.png')],
  ['no indica el separador', () => post().set('Content-Type', 'multipart/form-data').send('x')],
  [
    'está incompleta',
    () => post().set('Content-Type', 'multipart/form-data; boundary=limite').send('--limite\r\n'),
  ],
])('rechaza la petición si %s', async (_case, sendRequest) => {
  const response = await sendRequest();

  expect(response.status).toBe(400);
  expect(response.body).toEqual({
    error: { code: 'INVALID_REQUEST', message: 'La solicitud no es válida.' },
  });
});
