import type { RequestHandler } from 'express';
import type { AnalyzeService } from '../services/analyze.service.js';

/**
 * Traduce entre HTTP y `AnalyzeService`, sin reglas de negocio. No captura los errores:
 * Express los pasa a `errorHandler`, también los de funciones asíncronas.
 */
export class AnalyzeController {
  constructor(private readonly analyzeService: AnalyzeService) {}

  /** Requiere `uploadImage` antes, que garantiza que existe `request.file`. */
  readonly analyze: RequestHandler = async (request, response) => {
    const tags = await this.analyzeService.analyze(request.file!.buffer);
    response.json({ tags });
  };
}
