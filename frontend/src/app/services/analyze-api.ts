import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AnalyzeResponse, ErrorResponse, Tag } from '../models/analysis.model';

/** Error del análisis, con un mensaje que puede mostrarse al usuario. */
export class AnalyzeError extends Error {
  constructor(
    message: string,
    /** Código de la API, o `null` si la respuesta no tenía el formato estándar. */
    readonly code: string | null,
    options?: ErrorOptions,
  ) {
    super(message, options);
  }
}

/**
 * Cliente de la API. La ruta es relativa: en desarrollo la redirige `proxy.conf.json` y con Docker,
 * `nginx.conf`.
 */
@Injectable({ providedIn: 'root' })
export class AnalyzeApi {
  private readonly http = inject(HttpClient);

  /** Si el análisis falla, lanza un `AnalyzeError`. */
  async analyze(image: File): Promise<Tag[]> {
    const body = new FormData();
    body.append('image', image);

    try {
      const response = await firstValueFrom(this.http.post<AnalyzeResponse>('/api/analyze', body));
      return response.tags;
    } catch (error) {
      throw new AnalyzeError(toUserMessage(error), apiError(error)?.code ?? null, { cause: error });
    }
  }
}

function apiError(error: unknown): Partial<ErrorResponse['error']> | undefined {
  if (!(error instanceof HttpErrorResponse)) return undefined;
  return (error.error as Partial<ErrorResponse> | null)?.error;
}

function toUserMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const apiMessage = apiError(error)?.message;
    if (apiMessage) return apiMessage;

    // Sin conexión, el estado es 0. Si el backend está detenido, el proxy responde un 5xx vacío.
    if (error.status === 0 || error.status >= 500) return 'No se pudo conectar con el servidor.';
  }
  return 'Ocurrió un error inesperado. Inténtalo de nuevo.';
}
