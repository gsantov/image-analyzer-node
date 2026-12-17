import { createApp } from './app.js';

const PORT = 3000;

createApp().listen(PORT, (error) => {
  if (error) throw error;
  console.log(`Servidor iniciado en http://localhost:${PORT}`);
});
