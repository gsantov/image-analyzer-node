/**
 * Punto de entrada: lee la configuración, elige las implementaciones e inicia el servidor.
 * Para cambiar de proveedor de IA o de traducción, este es el único lugar que los crea.
 */
import { AnalyzeService } from './services/analyze.service.js';
import { createApp } from './app.js';
import { loadConfig, type Config } from './config/config.js';
import { GoogleVisionAnalyzer } from './providers/google-vision/google-vision-analyzer.js';
import { GoogleTranslateTranslator } from './providers/google-translate/google-translate-translator.js';

/** Sin una configuración válida, muestra solo el mensaje, sin la traza, y detiene el proceso. */
function readConfigOrExit(): Config {
  try {
    return loadConfig(process.env);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

const { googleVisionApiKey, googleTranslateApiKey, labelsLanguage, port } = readConfigOrExit();
// Vision da las etiquetas en inglés: solo hace falta traducirlas a otro idioma.
const labelTranslator =
  labelsLanguage === 'en'
    ? undefined
    : new GoogleTranslateTranslator(googleTranslateApiKey, labelsLanguage);
const analyzeService = new AnalyzeService(
  new GoogleVisionAnalyzer(googleVisionApiKey),
  labelTranslator,
);

createApp(analyzeService).listen(port, (error) => {
  if (error) throw error;
  console.log(`Servidor iniciado en http://localhost:${port}, con etiquetas en ${labelsLanguage}`);
});
