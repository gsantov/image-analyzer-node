import { Component } from '@angular/core';
import { AnalyzerPage } from './pages/analyzer/analyzer-page';
import { ToastContainer } from './components/toast-container/toast-container';

@Component({
  selector: 'app-root',
  imports: [AnalyzerPage, ToastContainer],
  template: `
    <app-analyzer-page />
    <app-toast-container />
  `,
})
export class App {}
