import {
  Component,
  computed,
  effect,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FileDetailsPipe } from '../../pipes/file-details.pipe';
import { validateImage } from '../../validators/validate-image';

/** Archivo que el servidor no aceptó, con el motivo. */
export interface FileRejection {
  file: File;
  message: string;
}

/**
 * Formulario para elegir la imagen, con el selector o arrastrándola, y ver su vista previa.
 * Valida el archivo y muestra sus errores, pero no lo envía: de eso se ocupa la página.
 */
@Component({
  selector: 'app-image-upload-form',
  imports: [FileDetailsPipe],
  templateUrl: './image-upload-form.html',
})
export class ImageUploadForm {
  /** Archivo elegido y válido, al pulsar "Analizar imagen". */
  readonly analyze = output<File>();
  /** Rechazo del backend para el archivo enviado, si lo hubo. */
  readonly rejection = input<FileRejection | null>(null);

  private readonly fileInput = viewChild.required<ElementRef<HTMLInputElement>>('fileInput');

  /** Elegido con el selector o soltado sobre la zona de carga. */
  protected readonly file = signal<File | null>(null);
  protected readonly dragging = signal(false);
  protected readonly previewUrl = signal('');

  /** Solo se muestra el rechazo mientras sigue elegido el mismo archivo. */
  protected readonly error = computed(() => {
    const file = this.file();
    if (!file) return null;
    const rejection = this.rejection();
    return validateImage(file) ?? (rejection?.file === file ? rejection.message : null);
  });

  constructor() {
    // Cada URL retiene el archivo en memoria hasta que se libera.
    effect((onCleanup) => {
      const file = this.file();
      if (!file || this.error()) return;
      const url = URL.createObjectURL(file);
      this.previewUrl.set(url);
      onCleanup(() => URL.revokeObjectURL(url));
    });
  }

  /** Lleva el foco al selector de archivo. */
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
    const file = this.file();
    if (file && !this.error()) this.analyze.emit(file);
  }
}
