import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Tag } from '../../models/analysis.model';
import { ResultsSection } from './results-section';

const PHOTO = new File(['foto'], 'perro.jpg', { type: 'image/jpeg' });
const OTHER_PHOTO = new File(['otra'], 'gato.png', { type: 'image/png' });

describe('ResultsSection', () => {
  let fixture: ComponentFixture<ResultsSection>;
  let element: HTMLElement;
  const createObjectURL = vi.fn((file: File) => `blob:${file.name}`);
  const revokeObjectURL = vi.fn();

  beforeEach(() => {
    Object.assign(URL, { createObjectURL, revokeObjectURL });
    createObjectURL.mockClear();
    revokeObjectURL.mockClear();
    fixture = TestBed.createComponent(ResultsSection);
    element = fixture.nativeElement;
  });

  async function show(image: File, tags: Tag[]): Promise<void> {
    fixture.componentRef.setInput('image', image);
    fixture.componentRef.setInput('tags', tags);
    await fixture.whenStable();
  }

  const mainResult = () => element.querySelector('[data-testid=main-result]');
  const otherTags = () =>
    [...element.querySelectorAll('li')].map((item) =>
      [...item.querySelectorAll('span')].map((span) => span.textContent?.trim()),
    );

  it('muestra la imagen analizada con su nombre, formato y tamaño', async () => {
    await show(PHOTO, []);

    const image = element.querySelector('img');
    expect(image?.getAttribute('src')).toBe('blob:perro.jpg');
    expect(image?.alt).toBe('Imagen analizada');
    expect(element.textContent).toContain('perro.jpg · JPG · 1 KB');
  });

  it('destaca la primera etiqueta como resultado principal, con su nivel de confianza', async () => {
    await show(PHOTO, [
      { label: 'Labrador Retriever', confidence: 0.9955745 },
      { label: 'Dog', confidence: 0.6 },
    ]);

    expect(mainResult()?.textContent).toContain('Resultado principal');
    expect(mainResult()?.textContent).toContain('Labrador Retriever');
    expect(mainResult()?.textContent).toContain('99.557%');
    expect(mainResult()?.textContent).toContain('Confianza muy alta');
  });

  it('muestra las demás etiquetas con su confianza, con 3 decimales como máximo y en el orden recibido', async () => {
    await show(PHOTO, [
      { label: 'Labrador Retriever', confidence: 0.9955745 },
      { label: 'Dog', confidence: 0.98 },
      { label: 'Grass', confidence: 0.12345678 },
    ]);

    expect(element.textContent).toContain('Otras etiquetas detectadas');
    expect(otherTags()).toEqual([
      ['Dog', '98%'],
      ['Grass', '12.345%'],
    ]);
  });

  it('muestra solo las 5 primeras etiquetas en total', async () => {
    const labels = ['Dog', 'Mammal', 'Snout', 'Puppy', 'Grass', 'Plant', 'Sky'];
    await show(
      PHOTO,
      labels.map((label, index) => ({ label, confidence: 0.9 - index / 10 })),
    );

    expect(mainResult()?.textContent).toContain('Dog');
    expect(otherTags().map(([label]) => label)).toEqual(['Mammal', 'Snout', 'Puppy', 'Grass']);
  });

  it('no muestra otras etiquetas si solo hay una', async () => {
    await show(PHOTO, [{ label: 'Dog', confidence: 0.98 }]);

    expect(mainResult()).not.toBeNull();
    expect(element.textContent).not.toContain('Otras etiquetas detectadas');
  });

  it('no muestra resultado principal ni lista si no hay etiquetas', async () => {
    await show(PHOTO, []);

    expect(mainResult()).toBeNull();
    expect(element.querySelector('ul')).toBeNull();
  });

  it('libera la imagen anterior al recibir otra', async () => {
    await show(PHOTO, []);

    await show(OTHER_PHOTO, []);

    expect(revokeObjectURL).toHaveBeenCalledExactlyOnceWith('blob:perro.jpg');
    expect(element.querySelector('img')?.getAttribute('src')).toBe('blob:gato.png');
  });

  it('libera la imagen al dejar de mostrarse', async () => {
    await show(PHOTO, []);

    fixture.destroy();

    expect(revokeObjectURL).toHaveBeenCalledExactlyOnceWith('blob:perro.jpg');
  });
});
