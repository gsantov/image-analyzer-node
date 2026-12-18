import { Component, inject } from '@angular/core';
import { ToastService } from '../../services/toast.service';

/** Dibuja los avisos de `ToastService`. Basta con uno en toda la aplicación. */
@Component({
  selector: 'app-toast-container',
  templateUrl: './toast-container.html',
})
export class ToastContainer {
  private readonly toastService = inject(ToastService);

  protected readonly toasts = this.toastService.toasts;

  protected dismiss(id: number): void {
    this.toastService.dismiss(id);
  }
}
