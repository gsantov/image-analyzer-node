import { Pipe, PipeTransform } from '@angular/core';

/** Muestra una confianza de 0 a 1 como porcentaje, con 3 decimales como máximo y redondeado hacia abajo. */
@Pipe({ name: 'confidence' })
export class ConfidencePipe implements PipeTransform {
  transform(confidence: number): string {
    // Vision envía como mucho 8 decimales. Redondear antes a esa precisión evita que la coma
    // flotante convierta 0.29 en 28.999…%, que al redondear hacia abajo daría 28.999%.
    const hundredMillionths = Math.round(confidence * 1e8);
    const thousandthsOfPercent = Math.floor(hundredMillionths / 1e3);
    return `${thousandthsOfPercent / 1e3}%`;
  }
}
