import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AnalyzeResponse, ErrorResponse, Tag } from '../models/analysis.model';

@Injectable({ providedIn: 'root' })
export class AnalyzeApi {
  private readonly http = inject(HttpClient);

  /** Si el análisis falla, lanza un error cuyo mensaje puede mostrarse al usuario. */
  async analyze(image: File): Promise<Tag[]> {
    const body = new FormData();
    body.append('image', image);

    try {
      const response = await firstValueFrom(this.http.post<AnalyzeResponse>('/api/analyze', body));
      return response.tags;
    } catch (error) {
      throw new Error(toUserMessage(error), { cause: error });
    }
  }
}

function toUserMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const apiMessage = (error.error as Partial<ErrorResponse> | null)?.error?.message;
    if (apiMessage) return apiMessage;

    // Sin conexión, el estado es 0. Si el backend está detenido, el proxy responde un 5xx vacío.
    if (error.status === 0 || error.status >= 500) return 'No se pudo conectar con el servidor.';
  }
  return 'Ocurrió un error inesperado. Inténtalo de nuevo.';
}
