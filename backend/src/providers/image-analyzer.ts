/** Etiqueta que describe el contenido de una imagen. */
export interface Tag {
  label: string;
  /** Entre 0 y 1. */
  confidence: number;
}

/** Proveedor de análisis de imágenes. Cada servicio de IA tiene su implementación. */
export interface ImageAnalyzer {
  /**
   * Devuelve las etiquetas de mayor a menor confianza, o una lista vacía si no encuentra ninguna.
   * Si el proveedor falla, lanza un `AppError`.
   */
  analyze(image: Buffer): Promise<Tag[]>;
}
