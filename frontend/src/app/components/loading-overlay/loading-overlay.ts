import { Component } from '@angular/core';

/** Cubre toda la pantalla, para impedir cualquier acción mientras dura el análisis. */
@Component({
  selector: 'app-loading-overlay',
  template: `
    <div class="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/60">
      <div class="flex flex-col items-center gap-4 rounded-xl bg-white px-8 py-6 shadow-lg">
        <div
          data-testid="spinner"
          aria-hidden="true"
          class="size-12 rounded-full border-4 border-slate-200 border-t-blue-700 motion-safe:animate-spin"
        ></div>
        <p role="status" class="font-medium">Analizando la imagen…</p>
      </div>
    </div>
  `,
})
export class LoadingOverlay {}
