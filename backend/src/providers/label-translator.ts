/** Traductor de etiquetas. Cada servicio de traducción tiene su implementación. */
export interface LabelTranslator {
  /** Devuelve las etiquetas traducidas, en el mismo orden. */
  translate(labels: string[]): Promise<string[]>;
}
