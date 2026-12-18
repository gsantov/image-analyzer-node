import type { ImageAnalyzer, Tag } from '../providers/image-analyzer.js';
import type { LabelTranslator } from '../providers/label-translator.js';
import { validateImage } from '../validators/validate-image.js';

/**
 * Caso de uso: valida la imagen, obtiene sus etiquetas y, si está configurado, las traduce.
 * No conoce Express ni Google, solo las interfaces que recibe.
 */
export class AnalyzeService {
  /** Sin `labelTranslator`, las etiquetas se devuelven como las da el proveedor. */
  constructor(
    private readonly imageAnalyzer: ImageAnalyzer,
    private readonly labelTranslator?: LabelTranslator,
  ) {}

  /** Valida antes de llamar al proveedor, para no gastar cuota en archivos incorrectos. */
  async analyze(image: Buffer): Promise<Tag[]> {
    validateImage(image);
    const tags = await this.imageAnalyzer.analyze(image);
    return this.translate(tags);
  }

  private async translate(tags: Tag[]): Promise<Tag[]> {
    if (!this.labelTranslator || !tags.length) return tags;

    try {
      const labels = await this.labelTranslator.translate(tags.map((tag) => tag.label));
      return tags.map((tag, index) => ({ ...tag, label: labels[index] ?? tag.label }));
    } catch (error) {
      // El análisis ya se hizo: mejor las etiquetas sin traducir que un error (D-14).
      console.error('No se pudieron traducir las etiquetas:', error);
      return tags;
    }
  }
}
