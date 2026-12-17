import { Router } from 'express';
import type { AnalyzeController } from './analyze.controller.js';
import { uploadImage } from './upload-image.middleware.js';

export function createAnalyzeRoutes(controller: AnalyzeController): Router {
  return Router().post('/analyze', uploadImage, controller.analyze);
}
