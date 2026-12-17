import { Component } from '@angular/core';
import { ToastContainer } from './toast/toast-container';

@Component({
  selector: 'app-root',
  imports: [ToastContainer],
  templateUrl: './app.html',
})
export class App {}
