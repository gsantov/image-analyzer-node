import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToastContainer } from './toast-container';
import { ToastService } from '../../services/toast.service';

describe('ToastContainer', () => {
  let fixture: ComponentFixture<ToastContainer>;
  let toastService: ToastService;
  let element: HTMLElement;

  beforeEach(() => {
    vi.useFakeTimers();
    fixture = TestBed.createComponent(ToastContainer);
    toastService = TestBed.inject(ToastService);
    element = fixture.nativeElement;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('anuncia los errores como alerta y el resto como estado', () => {
    toastService.showError('Falló');
    toastService.showInfo('Sin etiquetas');
    fixture.detectChanges();

    expect(element.querySelector('[role=alert]')?.textContent).toContain('Falló');
    expect(element.querySelector('[role=status]')?.textContent).toContain('Sin etiquetas');
  });

  it('permite cerrar un aviso', () => {
    toastService.showError('Falló');
    fixture.detectChanges();

    element.querySelector<HTMLButtonElement>('button[aria-label="Cerrar aviso"]')?.click();
    fixture.detectChanges();

    expect(element.textContent).not.toContain('Falló');
    expect(toastService.toasts()).toEqual([]);
  });
});
