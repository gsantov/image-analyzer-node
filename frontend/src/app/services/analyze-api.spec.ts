import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
  TestRequest,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AnalyzeApi } from './analyze-api';

const IMAGE = new File(['contenido'], 'foto.png', { type: 'image/png' });

describe('AnalyzeApi', () => {
  let api: AnalyzeApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(AnalyzeApi);
    http = TestBed.inject(HttpTestingController);
  });

  const sentRequest = (): TestRequest => http.expectOne({ method: 'POST', url: '/api/analyze' });

  it('envía la imagen en el campo "image"', () => {
    void api.analyze(IMAGE);

    const body = sentRequest().request.body as FormData;
    expect([...body.entries()]).toEqual([['image', IMAGE]]);
  });

  it('devuelve las etiquetas de la respuesta', async () => {
    const tags = [{ label: 'Dog', confidence: 0.98 }];

    const result = api.analyze(IMAGE);
    sentRequest().flush({ tags });

    expect(await result).toEqual(tags);
  });

  it('falla con el mensaje que envía la API', async () => {
    const result = api.analyze(IMAGE);
    sentRequest().flush(
      { error: { code: 'AI_SERVICE_TIMEOUT', message: 'El análisis tardó demasiado.' } },
      { status: 504, statusText: 'Gateway Timeout' },
    );

    await expect(result).rejects.toThrow('El análisis tardó demasiado.');
  });

  it('indica el código del error que envía la API', async () => {
    const result = api.analyze(IMAGE);
    sentRequest().flush(
      { error: { code: 'UNSUPPORTED_IMAGE_FORMAT', message: 'Formato no admitido.' } },
      { status: 415, statusText: 'Unsupported Media Type' },
    );

    await expect(result).rejects.toMatchObject({
      code: 'UNSUPPORTED_IMAGE_FORMAT',
      message: 'Formato no admitido.',
    });
  });

  it('informa de un problema de conexión si la petición no llega', async () => {
    const result = api.analyze(IMAGE);
    sentRequest().error(new ProgressEvent('error'));

    await expect(result).rejects.toThrow('No se pudo conectar con el servidor.');
    await expect(result).rejects.toMatchObject({ code: null });
  });

  it('informa de un problema de conexión si el proxy no encuentra el backend', async () => {
    const result = api.analyze(IMAGE);
    sentRequest().flush('', { status: 502, statusText: 'Bad Gateway' });

    await expect(result).rejects.toThrow('No se pudo conectar con el servidor.');
  });

  it('usa un mensaje general si el error tiene otro formato', async () => {
    const result = api.analyze(IMAGE);
    sentRequest().flush('<html>', { status: 413, statusText: 'Payload Too Large' });

    await expect(result).rejects.toThrow('Ocurrió un error inesperado. Inténtalo de nuevo.');
  });
});
