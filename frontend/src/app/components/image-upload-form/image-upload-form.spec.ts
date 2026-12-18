import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ImageUploadForm } from './image-upload-form';

const PHOTO = new File(['contenido'], 'foto.png', { type: 'image/png' });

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
  const dropZone = () => fileInput().labels![0]!;
  const analyzeButton = () => element.querySelector<HTMLButtonElement>('button[type=submit]')!;

  const choose = async (files: File[]) => {
    Object.defineProperty(fileInput(), 'files', { value: files, configurable: true });
    fileInput().dispatchEvent(new Event('change'));
    await fixture.whenStable();
  };
  const dragEvent = (type: string, files: File[] = []) => {
    const event = new Event(type, { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'dataTransfer', { value: { files } });
    dropZone().dispatchEvent(event);
    return event;
  };

  it('ofrece una zona para arrastrar o seleccionar la imagen, con los formatos admitidos', () => {
    expect(dropZone().textContent).toContain('Arrastra una imagen aquí');
    expect(dropZone().textContent).toContain('selecciona un archivo');
    expect(dropZone().textContent).toContain('Elegir una imagen');
    expect(dropZone().textContent).toContain('Desde tu galería o con la cámara');
    expect(dropZone().textContent).toContain('JPG o PNG · máximo 2 MB');
    expect(fileInput().accept).toBe('.jpg,.jpeg,.png');
  });

  it('desactiva "Analizar imagen" mientras no hay archivo', () => {
    expect(analyzeButton().textContent?.trim()).toBe('Analizar imagen');
    expect(analyzeButton().disabled).toBe(true);
  });

  it('entrega el archivo elegido al pulsar "Analizar imagen"', async () => {
    await choose([PHOTO]);
    expect(emittedFiles).toEqual([]);

    analyzeButton().click();

    expect(analyzeButton().disabled).toBe(false);
    expect(emittedFiles).toEqual([PHOTO]);
  });

  it('muestra el nombre del archivo elegido', async () => {
    await choose([PHOTO]);

    expect(element.textContent).toContain('foto.png');
  });

  it('vuelve a desactivar el botón si se cancela la elección', async () => {
    await choose([PHOTO]);
    await choose([]);

    expect(analyzeButton().disabled).toBe(true);
  });

  it('acepta la imagen soltada sobre la zona y la entrega al pulsar "Analizar imagen"', async () => {
    expect(dragEvent('dragover').defaultPrevented).toBe(true);
    const drop = dragEvent('drop', [PHOTO]);
    await fixture.whenStable();

    analyzeButton().click();

    expect(drop.defaultPrevented).toBe(true);
    expect(emittedFiles).toEqual([PHOTO]);
  });

  it('resalta la zona mientras se arrastra un archivo sobre ella', async () => {
    dragEvent('dragover');
    await fixture.whenStable();
    expect(dropZone().hasAttribute('data-dragging')).toBe(true);

    dragEvent('dragleave');
    await fixture.whenStable();
    expect(dropZone().hasAttribute('data-dragging')).toBe(false);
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
