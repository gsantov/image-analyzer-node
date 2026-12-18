import { AppError } from '../../errors/app-error.js';
import type { ImageAnalyzer, Tag } from '../image-analyzer.js';
import { analysisFailed, serviceTimeout, serviceUnavailable } from '../../errors/ai-service.errors.js';

const VISION_URL = 'https://vision.googleapis.com/v1/images:annotate';
const DEFAULT_TIMEOUT_MS = 10_000;

/** Parte de la respuesta de Vision que se usa. Hay un elemento por cada imagen enviada. */
interface VisionResponse {
  responses: {
    labelAnnotations?: { description: string; score: number }[];
    error?: { message: string };
  }[];
}

/**
 * Obtiene las etiquetas con Google Cloud Vision. Es la única clase que conoce su formato: convierte
 * las etiquetas a `Tag` y cualquier fallo a un `AppError`, sin reintentos.
 */
export class GoogleVisionAnalyzer implements ImageAnalyzer {
  constructor(
    private readonly apiKey: string,
    private readonly timeoutMs = DEFAULT_TIMEOUT_MS,
  ) {}

  async analyze(image: Buffer): Promise<Tag[]> {
    try {
      const response = await this.requestLabels(image);
      const body = await response.text();
      if (!response.ok) throw toHttpError(response.status, body);
      return parseTags(body);
    } catch (error) {
      throw toAppError(error);
    }
  }

  private requestLabels(image: Buffer): Promise<Response> {
    return fetch(VISION_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': this.apiKey },
      body: JSON.stringify({
        requests: [
          { image: { content: image.toString('base64') }, features: [{ type: 'LABEL_DETECTION' }] },
        ],
      }),
      signal: AbortSignal.timeout(this.timeoutMs),
    });
  }
}

function parseTags(body: string): Tag[] {
  const result = parseResult(body);
  if (result.error) {
    throw analysisFailed(new Error(`Vision no pudo procesar la imagen: ${result.error.message}`));
  }

  // Vision omite labelAnnotations cuando no encuentra etiquetas.
  return (result.labelAnnotations ?? []).map(({ description, score }) => {
    if (typeof description !== 'string' || typeof score !== 'number') throw invalidResponse();
    return { label: description, confidence: score };
  });
}

function parseResult(body: string): VisionResponse['responses'][number] {
  try {
    const result = (JSON.parse(body) as VisionResponse).responses[0];
    if (result) return result;
  } catch (error) {
    throw invalidResponse(error);
  }
  throw invalidResponse();
}

function invalidResponse(cause?: unknown): AppError {
  return analysisFailed(new Error('Vision devolvió una respuesta no válida', { cause }));
}

/** 429 indica que se agotó la cuota. */
function toHttpError(status: number, body: string): AppError {
  const cause = new Error(`Vision respondió ${status}: ${body}`);
  return status === 429 || status >= 500 ? serviceUnavailable(cause) : analysisFailed(cause);
}

function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  if (error instanceof Error && error.name === 'TimeoutError') return serviceTimeout(error);
  return serviceUnavailable(error);
}
