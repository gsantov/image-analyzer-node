import { Component, inject } from '@angular/core';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-toast-container',
  template: `
    <div class="fixed inset-x-4 top-4 z-50 flex flex-col gap-2 sm:left-auto sm:w-96">
      @for (toast of toasts(); track toast.id) {
        <div
          class="flex items-start justify-between gap-4 rounded-lg px-4 py-3 text-white shadow-lg"
          [class]="toast.type === 'error' ? 'bg-red-700' : 'bg-slate-800'"
          [attr.role]="toast.type === 'error' ? 'alert' : 'status'"
        >
          <p>{{ toast.message }}</p>
          <button
            type="button"
            class="cursor-pointer text-xl leading-none"
            aria-label="Cerrar aviso"
            (click)="dismiss(toast.id)"
          >
            &times;
          </button>
        </div>
      }
    </div>
  `,
})
export class ToastContainer {
  private readonly toastService = inject(ToastService);

  protected readonly toasts = this.toastService.toasts;

  protected dismiss(id: number): void {
    this.toastService.dismiss(id);
  }
}
