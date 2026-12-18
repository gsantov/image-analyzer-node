import { TestBed } from '@angular/core/testing';
import { LoadingOverlay } from './loading-overlay';

describe('LoadingOverlay', () => {
  let element: HTMLElement;

  beforeEach(async () => {
    const fixture = TestBed.createComponent(LoadingOverlay);
    await fixture.whenStable();
    element = fixture.nativeElement;
  });

  it('anuncia que la imagen se está analizando', () => {
    expect(element.querySelector('[role=status]')?.textContent?.trim()).toBe(
      'Analizando la imagen…',
    );
  });

  it('oculta el spinner a los lectores de pantalla', () => {
    const spinner = element.querySelector('[data-testid=spinner]');

    expect(spinner?.getAttribute('aria-hidden')).toBe('true');
  });
});
