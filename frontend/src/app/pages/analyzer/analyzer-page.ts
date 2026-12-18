import { afterNextRender, Component, inject, Injector, signal, viewChild } from '@angular/core';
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
  templateUrl: './analyzer-page.html',
})
export class AnalyzerPage {
  private readonly analyzeApi = inject(AnalyzeApi);
  private readonly toastService = inject(ToastService);
  private readonly injector = inject(Injector);
  private readonly uploadForm = viewChild(ImageUploadForm);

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

  protected startNewAnalysis(): void {
    this.result.set(null);
    // El botón pulsado desaparece: el foco pasa al selector del formulario, que se muestra de nuevo.
    afterNextRender(() => this.uploadForm()?.focus(), { injector: this.injector });
  }
}
