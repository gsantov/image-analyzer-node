import type { LabelTranslator } from '../label-translator.js';

/** Versión básica (v2): la única que admite API keys. */
const TRANSLATE_URL = 'https://translation.googleapis.com/language/translate/v2';
const DEFAULT_TIMEOUT_MS = 5_000;

interface TranslateResponse {
  data: { translations: { translatedText: string }[] };
}

/**
 * Traduce del inglés, el idioma de Vision, al idioma indicado. Lanza errores simples:
 * quien lo usa decide si un fallo de traducción impide responder.
 */
export class GoogleTranslateTranslator implements LabelTranslator {
  constructor(
    private readonly apiKey: string,
    private readonly targetLanguage: string,
    private readonly timeoutMs = DEFAULT_TIMEOUT_MS,
  ) {}

  async translate(labels: string[]): Promise<string[]> {
    if (!labels.length) return [];

    const response = await fetch(TRANSLATE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': this.apiKey },
      body: JSON.stringify({ q: labels, source: 'en', target: this.targetLanguage, format: 'text' }),
      signal: AbortSignal.timeout(this.timeoutMs),
    });
    const body = await response.text();
    if (!response.ok) throw new Error(`Translation respondió ${response.status}: ${body}`);
    return parseTranslations(body, labels.length);
  }
}

function parseTranslations(body: string, expectedCount: number): string[] {
  let translations: unknown;
  try {
    translations = (JSON.parse(body) as TranslateResponse).data.translations;
  } catch (error) {
    throw invalidResponse(error);
  }

  if (!Array.isArray(translations) || translations.length !== expectedCount) throw invalidResponse();
  return translations.map((translation: { translatedText?: unknown } | null) => {
    const text = translation?.translatedText;
    if (typeof text !== 'string') throw invalidResponse();
    return text;
  });
}

function invalidResponse(cause?: unknown): Error {
  return new Error('Translation devolvió una respuesta no válida', { cause });
}
