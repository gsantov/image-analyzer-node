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

  const shownTags = () =>
    [...element.querySelectorAll('li')].map((item) =>
      [...item.querySelectorAll('span')].map((span) => span.textContent?.trim()),
    );

  it('muestra la imagen analizada', async () => {
    await show(PHOTO, []);

    const image = element.querySelector('img');
    expect(image?.getAttribute('src')).toBe('blob:perro.jpg');
    expect(image?.alt).toBe('Imagen analizada');
  });

  it('muestra cada etiqueta con su confianza en porcentaje, con 3 decimales como máximo y en el orden recibido', async () => {
    await show(PHOTO, [
      { label: 'Dog', confidence: 0.98 },
      { label: 'Labrador Retriever', confidence: 0.9955745 },
      { label: 'Grass', confidence: 0.12345678 },
    ]);

    expect(shownTags()).toEqual([
      ['Dog', '98%'],
      ['Labrador Retriever', '99.557%'],
      ['Grass', '12.345%'],
    ]);
  });

  it('muestra solo las 5 primeras etiquetas', async () => {
    const labels = ['Dog', 'Mammal', 'Snout', 'Puppy', 'Grass', 'Plant', 'Sky'];
    await show(
      PHOTO,
      labels.map((label, index) => ({ label, confidence: 0.9 - index / 10 })),
    );

    expect(shownTags().map(([label]) => label)).toEqual(labels.slice(0, 5));
  });

  it('no muestra la lista si no hay etiquetas', async () => {
    await show(PHOTO, []);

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
