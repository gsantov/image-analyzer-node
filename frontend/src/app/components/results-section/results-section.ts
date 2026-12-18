import { Component, computed, effect, input, signal } from '@angular/core';
import { Tag } from '../../models/analysis.model';
import { ConfidencePipe } from '../../pipes/confidence.pipe';

/** Vision devuelve las etiquetas de mayor a menor confianza: se muestran las primeras. */
const MAX_TAGS = 5;

@Component({
  selector: 'app-results-section',
  imports: [ConfidencePipe],
  templateUrl: './results-section.html',
})
export class ResultsSection {
  readonly image = input.required<File>();
  readonly tags = input.required<Tag[]>();

  protected readonly visibleTags = computed(() => this.tags().slice(0, MAX_TAGS));

  protected readonly imageUrl = signal('');

  constructor() {
    // Cada URL retiene el archivo en memoria hasta que se libera.
    effect((onCleanup) => {
      const url = URL.createObjectURL(this.image());
      this.imageUrl.set(url);
      onCleanup(() => URL.revokeObjectURL(url));
    });
  }
}
