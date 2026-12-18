import express, { type Express } from 'express';
import { AnalyzeController } from './controllers/analyze.controller.js';
import { createAnalyzeRoutes } from './routes/analyze.routes.js';
import type { AnalyzeService } from './services/analyze.service.js';
import { AppError } from './errors/app-error.js';
import { errorHandler } from './middlewares/error-handler.middleware.js';

/**
 * Construye la aplicación Express sin abrir un puerto, para poder probarla con Supertest.
 * El orden importa: primero las rutas, después el 404 y al final el manejador de errores.
 */
export function createApp(analyzeService: AnalyzeService): Express {
  const app = express();
  app.disable('x-powered-by');

  app.use('/api', createAnalyzeRoutes(new AnalyzeController(analyzeService)));
  app.use(() => {
    throw new AppError(404, 'NOT_FOUND', 'El recurso solicitado no existe.');
  });
  app.use(errorHandler);

  return app;
}
