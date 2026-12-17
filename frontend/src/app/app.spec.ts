import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { ToastService } from './toast/toast.service';

describe('App', () => {
  it('muestra el título de la aplicación', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('h1')?.textContent).toBe(
      'Analizador Inteligente de Contenido de Imágenes',
    );
  });

  it('muestra los avisos al usuario', async () => {
    const fixture = TestBed.createComponent(App);

    TestBed.inject(ToastService).showError('Falló');
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Falló');
  });
});
