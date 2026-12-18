import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Tag } from '../../models/analysis.model';
import { AnalyzeApi } from '../../services/analyze-api';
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

  const analyze = async (file: File | null) => {
    fixture.debugElement.query(By.directive(ImageUploadForm)).componentInstance.analyze.emit(file);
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

  it('muestra el título de la aplicación', () => {
    expect(element.querySelector('h1')?.textContent?.trim()).toBe(
      'Analizador Inteligente de Contenido de Imágenes',
    );
  });

  it('avisa del problema y no envía la imagen si el archivo no es válido', async () => {
    await analyze(null);

    expect(toastMessages()).toEqual([['error', 'Selecciona una imagen para analizar.']]);
    expect(analyzeApi.analyze).not.toHaveBeenCalled();
    expect(isLoading()).toBe(false);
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

  it('muestra la imagen y avisa si no se detectaron etiquetas', async () => {
    await analyze(PHOTO);
    finishAnalysis.resolve([]);
    await settle();

    expect(results()?.querySelector('img')).not.toBeNull();
    expect(toastMessages()).toEqual([['info', 'No se detectaron etiquetas en la imagen.']]);
  });

  it('muestra el error y desbloquea la página si el análisis falla', async () => {
    await analyze(PHOTO);
    finishAnalysis.reject(new Error('No se pudo conectar con el servidor.'));
    await settle();

    expect(isLoading()).toBe(false);
    expect(isBlocked()).toBe(false);
    expect(results()).toBeNull();
    expect(toastMessages()).toEqual([['error', 'No se pudo conectar con el servidor.']]);
  });

  describe('con resultados de un análisis anterior', () => {
    beforeEach(async () => {
      await analyze(PHOTO);
      finishAnalysis.resolve([{ label: 'Dog', confidence: 0.98 }]);
      await settle();
    });

    it('los quita mientras analiza otra imagen y después muestra los nuevos', async () => {
      await analyze(new File(['otra'], 'gato.png', { type: 'image/png' }));

      expect(results()).toBeNull();

      finishAnalysis.resolve([{ label: 'Cat', confidence: 0.95 }]);
      await settle();

      expect(results()?.textContent).toContain('Cat');
      expect(results()?.textContent).not.toContain('Dog');
    });

    it('los conserva si el archivo nuevo no es válido', async () => {
      await analyze(null);

      expect(results()?.textContent).toContain('Dog');
    });

    it('deja la sección vacía si el nuevo análisis falla', async () => {
      await analyze(PHOTO);
      finishAnalysis.reject(new Error('No se pudo conectar con el servidor.'));
      await settle();

      expect(results()).toBeNull();
    });
  });
});
