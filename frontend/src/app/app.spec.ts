import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  it('muestra un aviso al analizar un archivo que no es una imagen admitida', async () => {
    Object.assign(URL, { createObjectURL: () => 'blob:gif', revokeObjectURL: () => undefined });
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const input = page.querySelector<HTMLInputElement>('input[type=file]')!;
    const gif = new File(['GIF89a'], 'animacion.gif', { type: 'image/gif' });
    Object.defineProperty(input, 'files', { value: [gif] });
    input.dispatchEvent(new Event('change'));
    await fixture.whenStable();

    page.querySelector<HTMLButtonElement>('button[type=submit]')?.click();
    await fixture.whenStable();

    expect(page.querySelector('[role=alert]')?.textContent).toContain(
      'El archivo debe ser una imagen JPG, JPEG o PNG.',
    );
  });
});
