import { ConfidenceLevelPipe } from './confidence-level.pipe';

const pipe = new ConfidenceLevelPipe();

describe('ConfidenceLevelPipe', () => {
  it.each([
    [1, 'muy alta'],
    [0.9, 'muy alta'],
    [0.8999, 'alta'],
    [0.75, 'alta'],
    [0.7499, 'media'],
    [0.5, 'media'],
    [0.4999, 'baja'],
    [0, 'baja'],
  ])('clasifica una confianza de %d como %s', (confidence, level) => {
    expect(pipe.transform(confidence)).toBe(level);
  });
});
