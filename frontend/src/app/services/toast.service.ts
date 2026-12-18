import { Injectable, signal } from '@angular/core';

const VISIBLE_MS = 5000;

export interface Toast {
  id: number;
  type: 'error' | 'info';
  message: string;
}

/** Guarda los avisos visibles. Cada uno se cierra solo a los 5 segundos. */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly visibleToasts = signal<Toast[]>([]);
  private nextId = 0;

  readonly toasts = this.visibleToasts.asReadonly();

  showError(message: string): void {
    this.show('error', message);
  }

  showInfo(message: string): void {
    this.show('info', message);
  }

  dismiss(id: number): void {
    this.visibleToasts.update((toasts) => toasts.filter((toast) => toast.id !== id));
  }

  private show(type: Toast['type'], message: string): void {
    const id = this.nextId++;
    this.visibleToasts.update((toasts) => [...toasts, { id, type, message }]);
    setTimeout(() => this.dismiss(id), VISIBLE_MS);
  }
}
