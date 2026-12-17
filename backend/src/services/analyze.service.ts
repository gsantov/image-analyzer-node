import type { ImageAnalyzer, Tag } from '../providers/image-analyzer.js';
import { validateImage } from '../validators/validate-image.js';

export class AnalyzeService {
  constructor(private readonly imageAnalyzer: ImageAnalyzer) {}

  async analyze(image: Buffer): Promise<Tag[]> {
    validateImage(image);
    return this.imageAnalyzer.analyze(image);
  }
}
