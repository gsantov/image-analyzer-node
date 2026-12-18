import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ImageUploadForm } from './image-upload-form';

describe('ImageUploadForm', () => {
  let fixture: ComponentFixture<ImageUploadForm>;
  let element: HTMLElement;
  let emittedFiles: (File | null)[];

  beforeEach(async () => {
    fixture = TestBed.createComponent(ImageUploadForm);
    element = fixture.nativeElement;
    emittedFiles = [];
    fixture.componentInstance.analyze.subscribe((file) => emittedFiles.push(file));
    await fixture.whenStable();
  });

  const fileInput = () => element.querySelector<HTMLInputElement>('input[type=file]')!;
  const clickAnalyze = () => element.querySelector('button')!.click();

  it('ofrece un selector de imágenes con etiqueta y el botón "Analizar"', () => {
    expect(fileInput().labels?.[0]?.textContent).toContain('Imagen');
    expect(fileInput().accept).toBe('.jpg,.jpeg,.png');
    expect(element.querySelector('button')?.textContent?.trim()).toBe('Analizar');
  });

  it('entrega el archivo elegido al pulsar "Analizar"', () => {
    const file = new File(['contenido'], 'foto.png', { type: 'image/png' });
    Object.defineProperty(fileInput(), 'files', { value: [file] });
    expect(emittedFiles).toEqual([]);

    clickAnalyze();

    expect(emittedFiles).toEqual([file]);
  });

  it('entrega null si no se eligió ningún archivo', () => {
    clickAnalyze();

    expect(emittedFiles).toEqual([null]);
  });

  it('no recarga la página al enviar el formulario', () => {
    const event = new Event('submit', { cancelable: true });

    element.querySelector('form')!.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
  });

  it('puede recibir el foco en el selector de archivo', () => {
    fixture.componentInstance.focus();

    expect(document.activeElement).toBe(fileInput());
  });
});
