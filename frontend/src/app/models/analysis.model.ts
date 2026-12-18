/** Etiqueta que describe el contenido de una imagen. */
export interface Tag {
  label: string;
  /** Entre 0 y 1. */
  confidence: number;
}

/** Respuesta correcta de `POST /api/analyze`. */
export interface AnalyzeResponse {
  tags: Tag[];
}

/** Formato de todos los errores de la API. */
export interface ErrorResponse {
  error: { code: string; message: string };
}
