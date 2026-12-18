import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Tag } from '../../models/analysis.model';
import { AnalyzeApi, AnalyzeError } from '../../services/analyze-api';
import { ToastService } from '../../services/toast.service';
import { AnalyzerPage } from './analyzer-page';
import { ImageUploadForm } from '../../components/image-upload-form/image-upload-form';

const PHOTO = new File(['contenido'], 'foto.png', { type: 'image/png' });

describe('AnalyzerPage', () => {
  let fixture: ComponentFixture<AnalyzerPage>;
  let element: HTMLElement;
  let analyzeApi: { analyze: ReturnType<typeof vi.fn> };
  let finishAnalysis: { resolve: (tags: Tag[]) => void; reject: (error: Error) => void };

  beforeEach(async () => {
    Object.assign(URL, { createObjectURL: () => 'blob:foto', revokeObjectURL: () => undefined });
    analyzeApi = {
      analyze: vi.fn(
        () =>
          new Promise<Tag[]>((resolve, reject) => {
            finishAnalysis = { resolve, reject };
          }),
      ),
    };
    TestBed.configureTestingModule({ providers: [{ provide: AnalyzeApi, useValue: analyzeApi }] });
    fixture = TestBed.createComponent(AnalyzerPage);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  const uploadForm = () =>
    fixture.debugElement.query(By.directive(ImageUploadForm)).componentInstance as ImageUploadForm;
  const analyze = async (file: File) => {
    uploadForm().analyze.emit(file);
    await fixture.whenStable();
  };
  const settle = async () => {
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
  };
  const toastMessages = () =>
    TestBed.inject(ToastService)
      .toasts()
      .map(({ type, message }) => [type, message]);
  const isLoading = () => element.querySelector('app-loading-overlay') !== null;
  const isBlocked = () => element.querySelector('main')?.hasAttribute('inert');
  const results = () => element.querySelector('app-results-section');

  it('muestra el título de la aplicación y explica para qué sirve', () => {
    const header = element.querySelector('header');
    expect(header?.querySelector('h1')?.textContent?.trim()).toBe('Analizador de imágenes');
    expect(header?.querySelector('p')?.textContent?.trim()).toBe(
      'Sube una foto y te decimos qué hay en ella.',
    );
  });

  it('envía la imagen válida y bloquea la página mientras se analiza', async () => {
    await analyze(PHOTO);

    expect(analyzeApi.analyze).toHaveBeenCalledWith(PHOTO);
    expect(isLoading()).toBe(true);
    expect(isBlocked()).toBe(true);
  });

  it('muestra los resultados y desbloquea la página cuando el análisis termina', async () => {
    await analyze(PHOTO);
    finishAnalysis.resolve([{ label: 'Dog', confidence: 0.98 }]);
    await settle();

    expect(isLoading()).toBe(false);
    expect(isBlocked()).toBe(false);
    expect(results()?.textContent).toContain('Dog');
    expect(toastMessages()).toEqual([]);
  });

  it('pasa el foco al título de los resultados cuando el análisis termina', async () => {
    await analyze(PHOTO);
    finishAnalysis.resolve([{ label: 'Dog', confidence: 0.98 }]);
    await settle();

    expect(document.activeElement?.textContent).toBe('Resultados');
  });

  it('muestra la imagen y avisa si no se detectaron etiquetas', async () => {
    await analyze(PHOTO);
    finishAnalysis.resolve([]);
    await settle();

    expect(results()?.querySelector('img')).not.toBeNull();
    expect(toastMessages()).toEqual([['info', 'No se detectaron etiquetas en la imagen.']]);
  });

  it('muestra el error y desbloquea la página si el análisis falla', async () => {
    await analyze(PHOTO);
    finishAnalysis.reject(new AnalyzeError('No se pudo conectar con el servidor.', null));
    await settle();

    expect(uploadForm().rejection()).toBeNull();
    expect(isLoading()).toBe(false);
    expect(isBlocked()).toBe(false);
    expect(results()).toBeNull();
    expect(toastMessages()).toEqual([['error', 'No se pudo conectar con el servidor.']]);
  });

  it.each(['IMAGE_REQUIRED', 'IMAGE_TOO_LARGE', 'UNSUPPORTED_IMAGE_FORMAT'])(
    'pasa al formulario, en lugar de a un aviso, el rechazo del archivo por %s',
    async (code) => {
      await analyze(PHOTO);
      finishAnalysis.reject(new AnalyzeError('El archivo no es una imagen.', code));
      await settle();

      expect(uploadForm().rejection()).toEqual({
        file: PHOTO,
        message: 'El archivo no es una imagen.',
      });
      expect(toastMessages()).toEqual([]);
      expect(isBlocked()).toBe(false);
    },
  );

  const form = () => element.querySelector('app-image-upload-form');
  const newAnalysisButton = () =>
    [...element.querySelectorAll('button')].find(
      (button) => button.textContent?.trim() === 'Analizar otra imagen',
    );
  const backButton = () => element.querySelector<HTMLButtonElement>('button[aria-label=Volver]');

  it('oculta el formulario y ofrece un nuevo análisis cuando el análisis termina bien', async () => {
    await analyze(PHOTO);
    finishAnalysis.resolve([{ label: 'Dog', confidence: 0.98 }]);
    await settle();

    expect(form()).toBeNull();
    expect(newAnalysisButton()).toBeDefined();
  });

  it('también ofrece un nuevo análisis si no se detectaron etiquetas', async () => {
    await analyze(PHOTO);
    finishAnalysis.resolve([]);
    await settle();

    expect(form()).toBeNull();
    expect(newAnalysisButton()).toBeDefined();
  });

  it('mantiene el mismo formulario, con su archivo, si el análisis falla', async () => {
    const formBefore = form();
    await analyze(PHOTO);
    finishAnalysis.reject(new Error('No se pudo conectar con el servidor.'));
    await settle();

    expect(form()).toBe(formBefore);
    expect(newAnalysisButton()).toBeUndefined();
  });

  it('muestra en los resultados el título sin la explicación, y un botón para volver', async () => {
    await analyze(PHOTO);
    finishAnalysis.resolve([{ label: 'Dog', confidence: 0.98 }]);
    await settle();

    expect(element.querySelector('h1')?.textContent?.trim()).toBe('Analizador de imágenes');
    expect(element.textContent).not.toContain('Sube una foto y te decimos qué hay en ella.');
    expect(backButton()).not.toBeNull();
  });

  describe.each([
    ['"Analizar otra imagen"', () => newAnalysisButton()],
    ['el botón de volver', () => backButton()],
  ])('al pulsar %s', (_name, button) => {
    beforeEach(async () => {
      await analyze(PHOTO);
      finishAnalysis.resolve([{ label: 'Dog', confidence: 0.98 }]);
      await settle();
      button()!.click();
      await fixture.whenStable();
    });

    it('quita los resultados y vuelve a mostrar el formulario, con el foco en el selector', () => {
      expect(results()).toBeNull();
      expect(newAnalysisButton()).toBeUndefined();
      expect(document.activeElement).toBe(element.querySelector('input[type=file]'));
    });

    it('permite analizar otra imagen y muestra solo sus resultados', async () => {
      await analyze(new File(['otra'], 'gato.png', { type: 'image/png' }));
      finishAnalysis.resolve([{ label: 'Cat', confidence: 0.95 }]);
      await settle();

      expect(results()?.textContent).toContain('Cat');
      expect(results()?.textContent).not.toContain('Dog');
    });
  });
});
