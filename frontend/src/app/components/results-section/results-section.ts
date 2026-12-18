import { Component, computed, effect, ElementRef, input, signal, viewChild } from '@angular/core';
import { Tag } from '../../models/analysis.model';
import { ConfidencePipe } from '../../pipes/confidence.pipe';
import { ConfidenceLevel, ConfidenceLevelPipe } from '../../pipes/confidence-level.pipe';
import { FileDetailsPipe } from '../../pipes/file-details.pipe';

/** Vision devuelve las etiquetas de mayor a menor confianza: se muestran las primeras. */
const MAX_TAGS = 5;

const LEVEL_CLASSES: Record<ConfidenceLevel, string> = {
  'muy alta': 'bg-green-100 text-green-800',
  alta: 'bg-green-100 text-green-800',
  media: 'bg-amber-100 text-amber-800',
  baja: 'bg-red-100 text-red-800',
};

/** Muestra la imagen analizada, la etiqueta principal con su nivel de confianza y las demás. */
@Component({
  selector: 'app-results-section',
  imports: [ConfidencePipe, ConfidenceLevelPipe, FileDetailsPipe],
  templateUrl: './results-section.html',
})
export class ResultsSection {
  readonly image = input.required<File>();
  readonly tags = input.required<Tag[]>();

  /** La primera etiqueta es la de mayor confianza. */
  protected readonly mainTag = computed(() => this.tags()[0]);
  protected readonly otherTags = computed(() => this.tags().slice(1, MAX_TAGS));
  protected readonly levelClasses = LEVEL_CLASSES;

  protected readonly imageUrl = signal('');
  private readonly title = viewChild.required<ElementRef<HTMLElement>>('title');

  constructor() {
    // Cada URL retiene el archivo en memoria hasta que se libera.
    effect((onCleanup) => {
      const url = URL.createObjectURL(this.image());
      this.imageUrl.set(url);
      onCleanup(() => URL.revokeObjectURL(url));
    });
  }

  /** Lleva el foco al título de los resultados. */
  focus(): void {
    this.title().nativeElement.focus();
  }
}
