import { Router } from 'express';
import type { AnalyzeController } from '../controllers/analyze.controller.js';
import { uploadImage } from '../middlewares/upload-image.middleware.js';

/** `uploadImage` va antes del controlador, que necesita la imagen ya leída. */
export function createAnalyzeRoutes(controller: AnalyzeController): Router {
  return Router().post('/analyze', uploadImage, controller.analyze);
}
