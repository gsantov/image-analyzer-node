import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  it('muestra un aviso al analizar sin elegir un archivo', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;

    page.querySelector<HTMLButtonElement>('button[type=submit]')?.click();
    await fixture.whenStable();

    expect(page.querySelector('[role=alert]')?.textContent).toContain(
      'Selecciona una imagen para analizar.',
    );
  });
});
