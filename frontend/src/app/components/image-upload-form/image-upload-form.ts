import { Component, ElementRef, output, viewChild } from '@angular/core';

@Component({
  selector: 'app-image-upload-form',
  template: `
    <form
      class="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      (submit)="submit($event, fileInput.files)"
    >
      <div class="flex flex-col gap-2">
        <label for="image" class="font-medium">Imagen</label>
        <input
          #fileInput
          id="image"
          type="file"
          accept=".jpg,.jpeg,.png"
          aria-describedby="image-help"
          class="w-full rounded-lg border border-slate-300 text-sm file:mr-4 file:cursor-pointer file:border-0 file:bg-slate-100 file:px-4 file:py-3 file:font-medium"
        />
        <p id="image-help" class="text-sm text-slate-600">JPG, JPEG o PNG, de hasta 2 MB.</p>
      </div>
      <button
        type="submit"
        class="cursor-pointer rounded-lg bg-blue-700 px-4 py-3 font-medium text-white hover:bg-blue-800"
      >
        Analizar
      </button>
    </form>
  `,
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
