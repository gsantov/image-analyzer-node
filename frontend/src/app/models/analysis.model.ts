export interface Tag {
  label: string;
  /** Entre 0 y 1. */
  confidence: number;
}

export interface AnalyzeResponse {
  tags: Tag[];
}

export interface ErrorResponse {
  error: { code: string; message: string };
}
