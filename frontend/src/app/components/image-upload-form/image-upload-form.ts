import { Component, effect, ElementRef, output, signal, viewChild } from '@angular/core';
import { FileDetailsPipe } from '../../pipes/file-details.pipe';

@Component({
  selector: 'app-image-upload-form',
  imports: [FileDetailsPipe],
  templateUrl: './image-upload-form.html',
})
export class ImageUploadForm {
  /** Archivo elegido al pulsar "Analizar imagen". */
  readonly analyze = output<File | null>();

  private readonly fileInput = viewChild.required<ElementRef<HTMLInputElement>>('fileInput');

  /** Elegido con el selector o soltado sobre la zona de carga. */
  protected readonly file = signal<File | null>(null);
  protected readonly dragging = signal(false);
  protected readonly previewUrl = signal('');

  constructor() {
    // Cada URL retiene el archivo en memoria hasta que se libera.
    effect((onCleanup) => {
      const file = this.file();
      if (!file) return;
      const url = URL.createObjectURL(file);
      this.previewUrl.set(url);
      onCleanup(() => URL.revokeObjectURL(url));
    });
  }

  focus(): void {
    this.fileInput().nativeElement.focus();
  }

  protected choose(files: FileList | null): void {
    this.file.set(files?.[0] ?? null);
  }

  protected dragOver(event: DragEvent): void {
    // Sin preventDefault, el navegador no permite soltar y abriría el archivo.
    event.preventDefault();
    this.dragging.set(true);
  }

  protected drop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    const file = event.dataTransfer?.files[0];
    if (file) this.file.set(file);
  }

  protected remove(): void {
    this.file.set(null);
    // Sin vaciarlo, volver a elegir el mismo archivo no avisaría del cambio.
    this.fileInput().nativeElement.value = '';
    this.focus();
  }

  protected submit(event: Event): void {
    event.preventDefault();
    this.analyze.emit(this.file());
  }
}
