import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/**
 * Servidor de juego en desarrollo (`npm run dev:server`). El proxy evita CORS en local.
 * Las pruebas e2e (apps/e2e) levantan otro en un puerto propio y lo indican con GAME_SERVER_URL.
 */
const GAME_SERVER = process.env['GAME_SERVER_URL'] ?? 'http://localhost:3001';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    proxy: {
      '/api': GAME_SERVER,
      '/socket.io': { target: GAME_SERVER, ws: true },
    },
  },
  preview: { port: 4173, host: true },
});
