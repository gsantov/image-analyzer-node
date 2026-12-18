const DEFAULT_PORT = 3000;
const MAX_PORT = 65535;

const LABELS_LANGUAGES = ['en', 'es'] as const;
/** Idioma en que se devuelven las etiquetas. Vision las da en inglés. */
export type LabelsLanguage = (typeof LABELS_LANGUAGES)[number];

/** Configuración ya validada. El resto del código no lee `process.env`. */
export interface Config {
  googleVisionApiKey: string;
  /** Si no se indica otra, es la de Vision, que debe tener acceso a Cloud Translation. */
  googleTranslateApiKey: string;
  labelsLanguage: LabelsLanguage;
  port: number;
}

/** Lanza un error que nombra la variable si falta la API key o si algún valor no es válido. */
export function loadConfig(env: NodeJS.ProcessEnv): Config {
  const googleVisionApiKey = readApiKey(env.GOOGLE_VISION_API_KEY);
  return {
    googleVisionApiKey,
    googleTranslateApiKey: env.GOOGLE_TRANSLATE_API_KEY?.trim() || googleVisionApiKey,
    labelsLanguage: readLabelsLanguage(env.LABELS_LANGUAGE),
    port: readPort(env.PORT),
  };
}

function readApiKey(value: string | undefined): string {
  const apiKey = value?.trim();
  if (!apiKey) {
    throw new Error('Falta la variable de entorno GOOGLE_VISION_API_KEY.');
  }
  return apiKey;
}

function readLabelsLanguage(value: string | undefined): LabelsLanguage {
  if (!value) return 'en';

  if (!LABELS_LANGUAGES.includes(value as LabelsLanguage)) {
    throw new Error(
      `La variable de entorno LABELS_LANGUAGE debe ser uno de: ${LABELS_LANGUAGES.join(', ')}.`,
    );
  }
  return value as LabelsLanguage;
}

function readPort(value: string | undefined): number {
  if (!value) return DEFAULT_PORT;

  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > MAX_PORT) {
    throw new Error(`La variable de entorno PORT debe ser un número entre 1 y ${MAX_PORT}.`);
  }
  return port;
}
