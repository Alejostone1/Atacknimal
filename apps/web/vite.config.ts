import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

/**
 * Cabeceras de seguridad de producción (vercel.json, Fase 13). La vista previa local las envía
 * también para que las pruebas e2e comprueben que la CSP no rompe nada. Sin
 * upgrade-insecure-requests: en local todo va por http.
 */
function productionHeaders(): Record<string, string> {
  const vercel = JSON.parse(
    readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8'),
  ) as {
    headers: { headers: { key: string; value: string }[] }[];
  };
  return Object.fromEntries(
    (vercel.headers[0]?.headers ?? []).map(({ key, value }) => [
      key,
      value.replace(/;\s*upgrade-insecure-requests/, ''),
    ]),
  );
}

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
  preview: { port: 4173, host: true, headers: productionHeaders() },
});
