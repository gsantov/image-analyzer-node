const DEFAULT_PORT = 3000;
const MAX_PORT = 65535;

export interface Config {
  googleVisionApiKey: string;
  port: number;
}

export function loadConfig(env: NodeJS.ProcessEnv): Config {
  return {
    googleVisionApiKey: readApiKey(env.GOOGLE_VISION_API_KEY),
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

function readPort(value: string | undefined): number {
  if (!value) return DEFAULT_PORT;

  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > MAX_PORT) {
    throw new Error(`La variable de entorno PORT debe ser un número entre 1 y ${MAX_PORT}.`);
  }
  return port;
}
