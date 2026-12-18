import { Component, ElementRef, output, viewChild } from '@angular/core';

@Component({
  selector: 'app-image-upload-form',
  templateUrl: './image-upload-form.html',
})
export class ImageUploadForm {
  /** Archivo elegido al pulsar "Analizar", o `null` si no hay ninguno. */
  readonly analyze = output<File | null>();

  private readonly fileInput = viewChild.required<ElementRef<HTMLInputElement>>('fileInput');

  focus(): void {
    this.fileInput().nativeElement.focus();
  }

  protected submit(event: Event, files: FileList | null): void {
    event.preventDefault();
    this.analyze.emit(files?.[0] ?? null);
  }
}
