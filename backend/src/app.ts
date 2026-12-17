import express, { type Express } from 'express';
import { AnalyzeController } from './analyze/analyze.controller.js';
import { createAnalyzeRoutes } from './analyze/analyze.routes.js';
import type { AnalyzeService } from './analyze/analyze.service.js';
import { AppError } from './errors/app-error.js';
import { errorHandler } from './errors/error-handler.middleware.js';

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
