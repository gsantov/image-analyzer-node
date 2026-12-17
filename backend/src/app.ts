import express, { type Express } from 'express';
import { AppError } from './errors/app-error.js';
import { errorHandler } from './errors/error-handler.middleware.js';

export function createApp(): Express {
  const app = express();
  app.disable('x-powered-by');

  app.use(() => {
    throw new AppError(404, 'NOT_FOUND', 'El recurso solicitado no existe.');
  });
  app.use(errorHandler);

  return app;
}
