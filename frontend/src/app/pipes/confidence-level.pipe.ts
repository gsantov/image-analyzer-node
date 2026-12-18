import { Pipe, PipeTransform } from '@angular/core';

export type ConfidenceLevel = 'muy alta' | 'alta' | 'media' | 'baja';

/** Umbrales de D-13, de mayor a menor. */
const LEVELS: [minimum: number, level: ConfidenceLevel][] = [
  [0.9, 'muy alta'],
  [0.75, 'alta'],
  [0.5, 'media'],
];

@Pipe({ name: 'confidenceLevel' })
export class ConfidenceLevelPipe implements PipeTransform {
  transform(confidence: number): ConfidenceLevel {
    return LEVELS.find(([minimum]) => confidence >= minimum)?.[1] ?? 'baja';
  }
}
