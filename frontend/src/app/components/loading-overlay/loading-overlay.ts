import { Component } from '@angular/core';

/** Cubre toda la pantalla, para impedir cualquier acción mientras dura el análisis. */
@Component({
  selector: 'app-loading-overlay',
  templateUrl: './loading-overlay.html',
})
export class LoadingOverlay {}
