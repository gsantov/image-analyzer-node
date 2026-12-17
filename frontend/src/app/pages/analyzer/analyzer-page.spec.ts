import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ToastService } from '../../services/toast.service';
import { AnalyzerPage } from './analyzer-page';
import { ImageUploadForm } from '../../components/image-upload-form/image-upload-form';

describe('AnalyzerPage', () => {
  let fixture: ComponentFixture<AnalyzerPage>;

  beforeEach(async () => {
    fixture = TestBed.createComponent(AnalyzerPage);
    await fixture.whenStable();
  });

  const analyze = (file: File | null) =>
    fixture.debugElement.query(By.directive(ImageUploadForm)).componentInstance.analyze.emit(file);
  const toastMessages = () =>
    TestBed.inject(ToastService)
      .toasts()
      .map(({ type, message }) => [type, message]);

  it('muestra el título de la aplicación', () => {
    const title = (fixture.nativeElement as HTMLElement).querySelector('h1');

    expect(title?.textContent?.trim()).toBe('Analizador Inteligente de Contenido de Imágenes');
  });

  it('avisa del problema si el archivo no es válido', () => {
    analyze(null);

    expect(toastMessages()).toEqual([['error', 'Selecciona una imagen para analizar.']]);
  });

  it('no muestra avisos si el archivo es válido', () => {
    analyze(new File(['contenido'], 'foto.png', { type: 'image/png' }));

    expect(toastMessages()).toEqual([]);
  });
});
