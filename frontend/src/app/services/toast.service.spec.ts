import { TestBed } from '@angular/core/testing';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    vi.useFakeTimers();
    service = TestBed.inject(ToastService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const visibleMessages = () => service.toasts().map(({ type, message }) => [type, message]);

  it('muestra los avisos en orden de llegada', () => {
    service.showError('Falló');
    service.showInfo('Sin etiquetas');

    expect(visibleMessages()).toEqual([
      ['error', 'Falló'],
      ['info', 'Sin etiquetas'],
    ]);
  });

  it('retira cada aviso a los 5 segundos de mostrarlo', () => {
    service.showError('Primero');
    vi.advanceTimersByTime(3000);
    service.showError('Segundo');

    vi.advanceTimersByTime(1999);
    expect(visibleMessages()).toHaveLength(2);

    vi.advanceTimersByTime(1);
    expect(visibleMessages()).toEqual([['error', 'Segundo']]);
  });

  it('cierra solo el aviso indicado, aunque el mensaje se repita', () => {
    service.showError('Falló');
    service.showError('Falló');
    const [first, second] = service.toasts();

    service.dismiss(first.id);

    expect(service.toasts()).toEqual([second]);
  });
});
