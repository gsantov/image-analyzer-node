import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ImageUploadForm } from './image-upload-form';

const PHOTO = new File(['contenido'], 'foto.png', { type: 'image/png' });

describe('ImageUploadForm', () => {
  let fixture: ComponentFixture<ImageUploadForm>;
  let element: HTMLElement;
  let emittedFiles: (File | null)[];

  beforeEach(async () => {
    Object.assign(URL, { createObjectURL: () => 'blob:foto', revokeObjectURL: vi.fn() });
    fixture = TestBed.createComponent(ImageUploadForm);
    element = fixture.nativeElement;
    emittedFiles = [];
    fixture.componentInstance.analyze.subscribe((file) => emittedFiles.push(file));
    await fixture.whenStable();
  });

  const fileInput = () => element.querySelector<HTMLInputElement>('input[type=file]')!;
  const dropZone = () => element.querySelector('label[for=image]');
  const preview = () => element.querySelector('[data-testid=preview]');
  const fileError = () => element.querySelector('[data-testid=file-error]');
  const alertText = () => element.querySelector('[role=alert]')?.textContent?.trim();
  const buttonNamed = (name: string) =>
    [...element.querySelectorAll('button')].find(
      (button) => (button.getAttribute('aria-label') ?? button.textContent?.trim()) === name,
    );
  const analyzeButton = () => element.querySelector<HTMLButtonElement>('button[type=submit]')!;

  const choose = async (files: File[]) => {
    Object.defineProperty(fileInput(), 'files', { value: files, configurable: true });
    fileInput().dispatchEvent(new Event('change'));
    await fixture.whenStable();
  };
  const dragEvent = (type: string, files: File[] = []) => {
    const event = new Event(type, { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'dataTransfer', { value: { files } });
    dropZone()!.dispatchEvent(event);
    return event;
  };

  it('ofrece una zona para arrastrar o seleccionar la imagen, con los formatos admitidos', () => {
    expect(dropZone()?.textContent).toContain('Arrastra una imagen aquí');
    expect(dropZone()?.textContent).toContain('selecciona un archivo');
    expect(dropZone()?.textContent).toContain('Elegir una imagen');
    expect(dropZone()?.textContent).toContain('Desde tu galería o con la cámara');
    expect(dropZone()?.textContent).toContain('JPG o PNG · máximo 2 MB');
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

  it('sustituye la zona de carga por la vista previa del archivo elegido', async () => {
    await choose([PHOTO]);

    expect(dropZone()).toBeNull();
    expect(preview()?.querySelector('img')?.getAttribute('src')).toBe('blob:foto');
    expect(preview()?.textContent).toContain('foto.png');
    expect(preview()?.textContent).toContain('PNG · 1 KB');
  });

  it('abre el selector al pulsar "Cambiar"', async () => {
    await choose([PHOTO]);
    const openPicker = vi.spyOn(fileInput(), 'click').mockImplementation(() => undefined);

    buttonNamed('Cambiar')!.click();

    expect(openPicker).toHaveBeenCalled();
  });

  describe('al quitar la imagen', () => {
    beforeEach(async () => {
      await choose([PHOTO]);
      buttonNamed('Quitar la imagen')!.click();
      await fixture.whenStable();
    });

    it('vuelve a la zona de carga y desactiva el botón', () => {
      expect(preview()).toBeNull();
      expect(dropZone()).not.toBeNull();
      expect(analyzeButton().disabled).toBe(true);
    });

    it('deja el foco en el selector y libera la vista previa', () => {
      expect(document.activeElement).toBe(fileInput());
      expect(fileInput().value).toBe('');
      expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:foto');
    });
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
    expect(dropZone()?.hasAttribute('data-dragging')).toBe(true);

    dragEvent('dragleave');
    await fixture.whenStable();
    expect(dropZone()?.hasAttribute('data-dragging')).toBe(false);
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

  describe('con un archivo que no se puede analizar', () => {
    const GIF = new File(['GIF89a'], 'animacion.gif', { type: 'image/gif' });

    it('muestra el error en lugar de la vista previa y desactiva el botón', async () => {
      await choose([GIF]);

      expect(preview()).toBeNull();
      expect(fileError()?.textContent).toContain('animacion.gif');
      expect(alertText()).toBe('El archivo debe ser una imagen JPG, JPEG o PNG.');
      expect(analyzeButton().disabled).toBe(true);
    });

    it('también comprueba el tamaño', async () => {
      const big = new File([new Uint8Array(2 * 1024 * 1024 + 1)], 'grande.png', {
        type: 'image/png',
      });

      await choose([big]);

      expect(alertText()).toBe('La imagen no puede superar los 2 MB.');
    });

    it('abre el selector al pulsar "Elegir otra imagen"', async () => {
      await choose([GIF]);
      const openPicker = vi.spyOn(fileInput(), 'click').mockImplementation(() => undefined);

      buttonNamed('Elegir otra imagen')!.click();

      expect(openPicker).toHaveBeenCalled();
    });

    it('vuelve a la zona de carga al quitar el archivo', async () => {
      await choose([GIF]);

      buttonNamed('Quitar la imagen')!.click();
      await fixture.whenStable();

      expect(fileError()).toBeNull();
      expect(dropZone()).not.toBeNull();
    });

    it('muestra el error con el que el servidor rechazó el archivo elegido', async () => {
      await choose([PHOTO]);

      fixture.componentRef.setInput('rejection', { file: PHOTO, message: 'Contenido no válido.' });
      await fixture.whenStable();

      expect(preview()).toBeNull();
      expect(alertText()).toBe('Contenido no válido.');
      expect(analyzeButton().disabled).toBe(true);
    });

    it('olvida el rechazo del servidor al elegir otro archivo', async () => {
      await choose([PHOTO]);
      fixture.componentRef.setInput('rejection', { file: PHOTO, message: 'Contenido no válido.' });
      await fixture.whenStable();

      await choose([new File(['otra'], 'otra.png', { type: 'image/png' })]);

      expect(fileError()).toBeNull();
      expect(preview()).not.toBeNull();
    });
  });
});
