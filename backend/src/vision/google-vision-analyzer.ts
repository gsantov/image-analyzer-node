import type { ImageAnalyzer, Tag } from './image-analyzer.js';

const VISION_URL = 'https://vision.googleapis.com/v1/images:annotate';

interface VisionResponse {
  responses: [{ labelAnnotations?: { description: string; score: number }[] }];
}

export class GoogleVisionAnalyzer implements ImageAnalyzer {
  constructor(private readonly apiKey: string) {}

  async analyze(image: Buffer): Promise<Tag[]> {
    const response = await this.requestLabels(image);
    const { responses } = (await response.json()) as VisionResponse;

    // Vision omite labelAnnotations cuando no encuentra etiquetas.
    const labels = responses[0].labelAnnotations ?? [];
    return labels.map(({ description, score }) => ({ label: description, confidence: score }));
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
    });
  }
}
