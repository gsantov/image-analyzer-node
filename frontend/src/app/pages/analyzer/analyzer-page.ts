import { Component, inject, signal } from '@angular/core';
import { Tag } from '../../models/analysis.model';
import { AnalyzeApi } from '../../services/analyze-api';
import { ToastService } from '../../services/toast.service';
import { ImageUploadForm } from '../../components/image-upload-form/image-upload-form';
import { LoadingOverlay } from '../../components/loading-overlay/loading-overlay';
import { ResultsSection } from '../../components/results-section/results-section';
import { validateImage } from '../../validators/validate-image';

interface AnalysisResult {
  image: File;
  tags: Tag[];
}

@Component({
  selector: 'app-analyzer-page',
  imports: [ImageUploadForm, LoadingOverlay, ResultsSection],
  template: `
    <!-- inert impide usar la página con el ratón y con el teclado mientras se analiza. -->
    <main
      class="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-8"
      [attr.inert]="loading() ? '' : null"
    >
      <h1 class="text-center text-2xl font-bold">
        Analizador Inteligente de Contenido de Imágenes
      </h1>
      <app-image-upload-form (analyze)="analyze($event)" />
      @if (result(); as result) {
        <app-results-section [image]="result.image" [tags]="result.tags" />
      }
    </main>
    @if (loading()) {
      <app-loading-overlay />
    }
  `,
})
export class AnalyzerPage {
  private readonly analyzeApi = inject(AnalyzeApi);
  private readonly toastService = inject(ToastService);

  protected readonly loading = signal(false);
  protected readonly result = signal<AnalysisResult | null>(null);

  protected async analyze(file: File | null): Promise<void> {
    const problem = validateImage(file);
    if (problem) {
      this.toastService.showError(problem);
      return;
    }
    // validateImage ya avisa de la falta de archivo: esta línea solo informa a TypeScript.
    if (!file) return;

    // Se quitan aquí, y no al validar, para conservarlos si el archivo nuevo no es válido.
    this.result.set(null);
    this.loading.set(true);
    try {
      const tags = await this.analyzeApi.analyze(file);
      this.result.set({ image: file, tags });
      if (!tags.length) this.toastService.showInfo('No se detectaron etiquetas en la imagen.');
    } catch (error) {
      this.toastService.showError((error as Error).message);
    } finally {
      this.loading.set(false);
    }
  }
}
