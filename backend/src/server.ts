import { createApp } from './app.js';
import { loadConfig, type Config } from './config.js';

function readConfigOrExit(): Config {
  try {
    return loadConfig(process.env);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

const { port } = readConfigOrExit();

createApp().listen(port, (error) => {
  if (error) throw error;
  console.log(`Servidor iniciado en http://localhost:${port}`);
});
