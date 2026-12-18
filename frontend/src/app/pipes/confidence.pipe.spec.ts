import { ConfidencePipe } from './confidence.pipe';

describe('ConfidencePipe', () => {
  const pipe = new ConfidencePipe();

  it.each([
    [0.9955745, '99.557%'],
    [0.884147, '88.414%'],
    [0.12345678, '12.345%'],
    [0.98, '98%'],
    [0.5, '50%'],
    [1, '100%'],
    [0, '0%'],
  ])(
    'muestra %s como %s, con 3 decimales como máximo y redondeado hacia abajo',
    (confidence, shown) => {
      expect(pipe.transform(confidence)).toBe(shown);
    },
  );

  it.each([
    [0.29, '29%'],
    [0.57, '57%'],
    [0.1234, '12.34%'],
  ])('no pierde una milésima por la coma flotante: %s es %s', (confidence, shown) => {
    expect(pipe.transform(confidence)).toBe(shown);
  });
});
