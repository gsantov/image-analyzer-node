import { Pipe, PipeTransform } from '@angular/core';

const KB = 1024;
const MB = 1024 * KB;
const FORMATS: Record<string, string> = { 'image/jpeg': 'JPG', 'image/png': 'PNG' };
const MEGABYTES = new Intl.NumberFormat('es', { maximumFractionDigits: 1 });

/** Formato y tamaño del archivo, como "JPG · 184 KB". */
@Pipe({ name: 'fileDetails' })
export class FileDetailsPipe implements PipeTransform {
  transform(file: File): string {
    const format = FORMATS[file.type] ?? extension(file.name);
    const size = formatSize(file.size);
    return format ? `${format} · ${size}` : size;
  }
}

function extension(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot + 1).toUpperCase() : '';
}

function formatSize(bytes: number): string {
  if (bytes >= MB) return `${MEGABYTES.format(bytes / MB)} MB`;
  // Nunca "0 KB": el archivo existe aunque pese menos de 1 KB.
  return `${Math.max(1, Math.round(bytes / KB))} KB`;
}
