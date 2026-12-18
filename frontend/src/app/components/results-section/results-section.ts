import { Component, computed, effect, input, signal } from '@angular/core';
import { Tag } from '../../models/analysis.model';
import { ConfidencePipe } from '../../pipes/confidence.pipe';

/** Vision devuelve las etiquetas de mayor a menor confianza: se muestran las primeras. */
const MAX_TAGS = 5;

@Component({
  selector: 'app-results-section',
  imports: [ConfidencePipe],
  template: `
    <section
      aria-labelledby="results-title"
      class="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <h2 id="results-title" class="text-xl font-bold">Resultados</h2>
      <div class="grid gap-6 md:grid-cols-2">
        <img
          [src]="imageUrl()"
          alt="Imagen analizada"
          class="max-h-80 w-full rounded-lg bg-slate-100 object-contain"
        />
        @if (visibleTags().length) {
          <ul class="flex flex-col gap-3">
            @for (tag of visibleTags(); track $index) {
              <li class="flex flex-col gap-1">
                <div class="flex justify-between gap-4">
                  <span class="font-medium">{{ tag.label }}</span>
                  <span class="text-slate-600">{{ tag.confidence | confidence }}</span>
                </div>
                <div class="h-2 rounded-full bg-slate-200" aria-hidden="true">
                  <div
                    class="h-2 rounded-full bg-blue-700"
                    [style.width.%]="tag.confidence * 100"
                  ></div>
                </div>
              </li>
            }
          </ul>
        }
      </div>
    </section>
  `,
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
