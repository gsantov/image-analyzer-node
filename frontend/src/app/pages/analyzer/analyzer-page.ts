import { Component, inject } from '@angular/core';
import { ToastService } from '../../services/toast.service';
import { ImageUploadForm } from '../../components/image-upload-form/image-upload-form';
import { validateImage } from '../../validators/validate-image';

@Component({
  selector: 'app-analyzer-page',
  imports: [ImageUploadForm],
  template: `
    <main class="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-8">
      <h1 class="text-center text-2xl font-bold">
        Analizador Inteligente de Contenido de Imágenes
      </h1>
      <app-image-upload-form (analyze)="analyze($event)" />
    </main>
  `,
})
export class AnalyzerPage {
  private readonly toastService = inject(ToastService);

  protected analyze(file: File | null): void {
    const problem = validateImage(file);
    if (problem) this.toastService.showError(problem);
  }
}
