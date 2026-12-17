export interface Tag {
  label: string;
  /** Entre 0 y 1. */
  confidence: number;
}

/** Proveedor de análisis de imágenes. Cada servicio de IA tiene su implementación. */
export interface ImageAnalyzer {
  analyze(image: Buffer): Promise<Tag[]>;
}
