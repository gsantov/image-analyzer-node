import { Component } from '@angular/core';
import { AnalyzerPage } from './analyzer/analyzer-page';
import { ToastContainer } from './toast/toast-container';

@Component({
  selector: 'app-root',
  imports: [AnalyzerPage, ToastContainer],
  template: `
    <app-analyzer-page />
    <app-toast-container />
  `,
})
export class App {}
