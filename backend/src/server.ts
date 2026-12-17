import { AnalyzeService } from './services/analyze.service.js';
import { createApp } from './app.js';
import { loadConfig, type Config } from './config/config.js';
import { GoogleVisionAnalyzer } from './providers/google-vision/google-vision-analyzer.js';

function readConfigOrExit(): Config {
  try {
    return loadConfig(process.env);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

const { googleVisionApiKey, port } = readConfigOrExit();
const analyzeService = new AnalyzeService(new GoogleVisionAnalyzer(googleVisionApiKey));

createApp(analyzeService).listen(port, (error) => {
  if (error) throw error;
  console.log(`Servidor iniciado en http://localhost:${port}`);
});
