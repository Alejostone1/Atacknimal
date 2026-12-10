import { defineConfig, devices } from '@playwright/test';

/**
 * Pruebas de extremo a extremo (decisión #045): la web compilada (vite preview) y el servidor de
 * juego reales, en puertos propios para no chocar con `npm run dev`. El servidor usa memoria y
 * tiempos cortos para que los casos de abandono no tarden un minuto.
 */
const SERVER_PORT = 3101;
const WEB_PORT = 4273;
export const RECONNECT_GRACE_SECONDS = 6;

const CI = process.env['CI'] !== undefined;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  workers: CI ? 2 : 3,
  timeout: 90_000,
  expect: { timeout: 10_000 },
  reporter: CI
    ? [['github'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${String(WEB_PORT)}`,
    locale: 'es-ES',
    // Por defecto sin animaciones: la IA espera 250 ms y el duelo se dibuja ya resuelto.
    // Las animaciones completas tienen su propia prueba (animaciones.spec.ts).
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'escritorio', use: { ...devices['Desktop Chrome'] } },
    // En el celular solo lo que no depende de varios jugadores: las salas ya se prueban arriba.
    // Las animaciones completas tampoco: sin GPU, dibujar a 3× píxeles es tan lento que el duelo
    // no acaba a tiempo (en un celular real lo dibuja su GPU).
    {
      name: 'android',
      use: { ...devices['Pixel 7'] },
      testIgnore: /online|red|animaciones/,
    },
    {
      name: 'iphone',
      use: { ...devices['iPhone 13'] },
      testIgnore: /online|red|animaciones|accesibilidad/,
    },
  ],
  webServer: [
    {
      command: 'npm run start --workspace @atacknimal/server',
      cwd: '../..',
      url: `http://localhost:${String(SERVER_PORT)}/health`,
      reuseExistingServer: !CI,
      env: {
        PORT: String(SERVER_PORT),
        DB_DRIVER: 'memory',
        RECONNECT_GRACE_SECONDS: String(RECONNECT_GRACE_SECONDS),
        // El servidor rechaza WebSockets de otros orígenes (Fase 13): la web de pruebas es este.
        CORS_ORIGIN: `http://localhost:${String(WEB_PORT)}`,
      },
    },
    {
      command: `npm run build --workspace @atacknimal/web && npm run preview --workspace @atacknimal/web -- --port ${String(WEB_PORT)} --strictPort`,
      cwd: '../..',
      url: `http://localhost:${String(WEB_PORT)}`,
      reuseExistingServer: !CI,
      timeout: 180_000,
      env: { GAME_SERVER_URL: `http://localhost:${String(SERVER_PORT)}` },
    },
  ],
});
