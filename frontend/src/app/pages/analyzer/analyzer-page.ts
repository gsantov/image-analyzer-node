import { afterNextRender, Component, inject, Injector, signal, viewChild } from '@angular/core';
import { Tag } from '../../models/analysis.model';
import { AnalyzeApi, AnalyzeError } from '../../services/analyze-api';
import { ToastService } from '../../services/toast.service';
import {
  FileRejection,
  ImageUploadForm,
} from '../../components/image-upload-form/image-upload-form';
import { LoadingOverlay } from '../../components/loading-overlay/loading-overlay';
import { ResultsSection } from '../../components/results-section/results-section';

/** Errores del archivo: se muestran en el formulario y no como aviso (D-12). */
const FILE_ERROR_CODES = ['IMAGE_REQUIRED', 'IMAGE_TOO_LARGE', 'UNSUPPORTED_IMAGE_FORMAT'];

/** La imagen se guarda junto a sus etiquetas, para mostrarla en los resultados. */
interface AnalysisResult {
  image: File;
  tags: Tag[];
}

/**
 * Coordina el flujo: formulario, análisis y resultados. Es la única pieza que guarda el estado y
 * que conoce a las demás. Muestra el formulario mientras `result` es `null` y los resultados en
 * caso contrario.
 */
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
  private readonly resultsSection = viewChild(ResultsSection);

  protected readonly loading = signal(false);
  protected readonly result = signal<AnalysisResult | null>(null);
  /** Rechazo del backend, que se muestra en el formulario. */
  protected readonly rejection = signal<FileRejection | null>(null);

  /** El formulario solo entrega archivos que ya validó. */
  protected async analyze(file: File): Promise<void> {
    this.loading.set(true);
    try {
      const tags = await this.analyzeApi.analyze(file);
      this.result.set({ image: file, tags });
      // El formulario desaparece: el foco pasa a los resultados, para anunciarlos y seguir desde ahí.
      afterNextRender(() => this.resultsSection()?.focus(), { injector: this.injector });
      if (!tags.length) this.toastService.showInfo('No se detectaron etiquetas en la imagen.');
    } catch (error) {
      const { message } = error as Error;
      if (error instanceof AnalyzeError && FILE_ERROR_CODES.includes(error.code ?? '')) {
        this.rejection.set({ file, message });
      } else {
        this.toastService.showError(message);
      }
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
