import { Component } from '@angular/core';
import { AnalyzerPage } from './pages/analyzer/analyzer-page';
import { ToastContainer } from './components/toast-container/toast-container';

/** Los avisos están fuera de la página, para que sigan activos cuando esta se bloquea al analizar. */
@Component({
  selector: 'app-root',
  imports: [AnalyzerPage, ToastContainer],
  templateUrl: './app.html',
})
export class App {}
