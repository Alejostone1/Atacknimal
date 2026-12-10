import {
  test as base,
  errors,
  expect,
  type Browser,
  type BrowserContext,
  type Page,
} from '@playwright/test';

export { expect };

/**
 * Errores de consola que no son fallos de la app: recursos que el servidor responde con 404 a
 * propósito (sala inexistente) y el socket caído en las pruebas de red.
 */
const EXPECTED_CONSOLE = /Failed to load resource|WebSocket|ERR_INTERNET_DISCONNECTED|net::ERR_/;

/** Recoge excepciones sin capturar y errores de consola de una página. */
export function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => {
    errors.push(`pageerror: ${error.message}`);
  });
  page.on('console', (message) => {
    if (message.type() === 'error' && !EXPECTED_CONSOLE.test(message.text())) {
      errors.push(`console: ${message.text()}`);
    }
  });
  return errors;
}

/** `test` con una comprobación automática: ninguna prueba puede dejar errores en la consola. */
export const test = base.extend<{ errors: string[] }>({
  errors: [
    async ({ page }, use) => {
      const errors = trackErrors(page);
      await use(errors);
      expect(errors, 'errores en la consola del navegador').toEqual([]);
    },
    { auto: true },
  ],
});

/** Equipo por defecto: uno de cada hábitat, con dos de los animales nuevos de la Fase 10c. */
export const TEAM = ['León', 'Orca', 'Colibrí', 'Ardilla'] as const;

/** Tope de acciones por partida (el reglamento corta antes, en `maxDuels`). */
const MAX_STEPS = 400;

export type Outcome = '¡Victoria!' | 'Derrota' | 'Empate';

/** Carta de un animal en la selección de equipo (su nombre accesible empieza por el del animal). */
export function animalCard(page: Page, name: string) {
  return page.getByRole('button', { name: new RegExp(`^${name} `) });
}

/** Abre la selección de equipo (ya en ella o desde la sala) y elige los animales indicados. */
export async function pickTeam(page: Page, names: readonly string[] = TEAM): Promise<void> {
  await expect(page.getByRole('heading', { level: 1, name: /^Elige tu/ })).toBeVisible();
  for (const name of names) {
    const card = animalCard(page, name);
    await card.click();
    await expect(card).toHaveAttribute('aria-pressed', 'true');
  }
  await page.getByRole('link', { name: 'Confirmar equipo' }).click();
}

/** Contra la IA en la dificultad pedida, hasta la pantalla de "Empezar partida" incluida. */
export async function startLocalMatch(
  page: Page,
  difficulty: 'Fácil' | 'Normal' | 'Difícil' = 'Fácil',
): Promise<void> {
  await page.goto('/jugar');
  await page.getByRole('radio', { name: new RegExp(`^${difficulty}`) }).click();
  await page.getByRole('link', { name: 'Elegir equipo' }).click();
  await pickTeam(page);
  await expect(page.getByRole('heading', { level: 1, name: 'Listo para el duelo' })).toBeVisible();
  await page.getByRole('button', { name: 'Empezar partida' }).click();
  await expect(page).toHaveURL(/\/partida$/);
}

/**
 * Juega una acción cuando le toca a esta página: ataca, defiende o continúa tras un duelo.
 * Elige la opción `n`-ésima entre las disponibles (rotando) para recorrer estados distintos.
 * Devuelve el resultado si la partida ya terminó.
 */
export async function playStep(page: Page, n: number): Promise<Outcome | null> {
  const end = page.getByRole('heading', { level: 1, name: /^(¡Victoria!|Derrota|Empate)$/ });
  const attack = page.getByText('Tu turno: ataca');
  const defend = page.getByText('Te atacan', { exact: true });
  const next = page.getByRole('button', { name: /^(Continuar|Ver resultado)$/ });
  await expect(end.or(attack).or(defend).or(next).first()).toBeVisible({ timeout: 45_000 });

  if (await end.isVisible()) return (await end.textContent()) as Outcome;
  try {
    await act(page, n, { attack, defend, next });
  } catch (error) {
    // Online, si se agota el turno el servidor juega por ti y el panel desaparece a mitad de
    // la jugada: no es un fallo, se vuelve a mirar qué toca.
    if (!(error instanceof errors.TimeoutError)) throw error;
  }
  return null;
}

type Panels = Record<'attack' | 'defend' | 'next', ReturnType<Page['getByText']>>;

/** Una acción, con un tiempo corto por clic para no quedarse esperando a un botón que ya no está. */
async function act(page: Page, n: number, { attack, defend, next }: Panels): Promise<void> {
  const timeout = 5_000;
  if (await next.isVisible()) {
    await next.click({ timeout });
    return;
  }
  if (await attack.isVisible()) {
    for (const step of ['1 · Hábitat', '2 · Tu animal', '3 · Atributo']) {
      const options = page.getByRole('group', { name: step }).locator('button:enabled');
      const count = await options.count();
      if (count === 0) return; // la vista cambió mientras tanto: se reintenta
      await options.nth(n % count).click({ timeout });
    }
    await page.getByRole('button', { name: /^Atacar con / }).click({ timeout });
    return;
  }
  if (await defend.isVisible()) {
    const options = page.getByRole('button', { name: /vitalidad \d+ de \d+$/ });
    const count = await options.count();
    if (count === 0) return;
    await options.nth(n % count).click({ timeout });
    await page.getByRole('button', { name: /^Defender con / }).click({ timeout });
  }
}

/** Juega hasta el final de la partida y devuelve el resultado que ve esta página. */
export async function playToEnd(page: Page): Promise<Outcome> {
  for (let n = 0; n < MAX_STEPS; n++) {
    const outcome = await playStep(page, n);
    if (outcome !== null) return outcome;
  }
  throw new Error(`La partida no terminó en ${String(MAX_STEPS)} acciones`);
}

/** Juega hasta que el registro tenga al menos `duels` duelos y no quede ninguno a la vista. */
export async function playDuels(page: Page, duels: number): Promise<void> {
  const log = page.getByText(/^Registro del combate \(\d+\)/);
  const next = page.getByRole('button', { name: /^(Continuar|Ver resultado)$/ });
  for (let n = 0; n < MAX_STEPS; n++) {
    const text = (await log.isVisible()) ? await log.textContent() : null;
    const played = Number(text?.match(/\d+/)?.[0] ?? '0');
    if (played >= duels && !(await next.isVisible())) return;
    if ((await playStep(page, n)) !== null) return;
  }
}

/** Abandona la partida desde el botón de la cabecera, confirmando. */
export async function concede(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Abandonar' }).click();
  await page.getByRole('button', { name: 'Sí, abandonar' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Derrota' })).toBeVisible();
}

/** Un jugador online: su propio contexto (pestaña con su sesión) y su página. */
export interface Player {
  context: BrowserContext;
  page: Page;
  errors: string[];
}

export async function newPlayer(browser: Browser): Promise<Player> {
  const context = await browser.newContext();
  const page = await context.newPage();
  return { context, page, errors: trackErrors(page) };
}

/** Cierra los jugadores comprobando que ninguno tuvo errores en la consola. */
export async function closePlayers(...players: Player[]): Promise<void> {
  for (const player of players) {
    expect(player.errors, 'errores en la consola del navegador').toEqual([]);
    await player.context.close();
  }
}

/** Crea una sala y devuelve su código. */
export async function createRoom(
  page: Page,
  nickname: string,
  mode: '1 vs 1' | '2 vs 2' = '1 vs 1',
): Promise<string> {
  await page.goto('/sala');
  await page.getByLabel('Tu apodo').fill(nickname);
  await page.getByRole('radio', { name: mode }).click();
  await page.getByRole('button', { name: 'Crear sala', exact: true }).click();
  const heading = page.getByRole('heading', { level: 1, name: /^Sala [A-Z0-9]{6}$/ });
  await expect(heading).toBeVisible({ timeout: 30_000 });
  const code = (await heading.textContent())?.slice(-6);
  if (code === undefined) throw new Error('Sin código de sala');
  return code;
}

/** Entra en una sala con su enlace, como quien escanea el QR. */
export async function joinRoom(page: Page, code: string, nickname: string): Promise<void> {
  await page.goto(`/sala/${code}`);
  await page.getByLabel('Tu apodo').fill(nickname);
  await page.getByRole('button', { name: 'Entrar en la sala' }).click();
  await expect(page.getByRole('heading', { level: 1, name: `Sala ${code}` })).toBeVisible();
}

/** En la sala: elige equipo, vuelve y lo confirma. */
export async function confirmRoomTeam(page: Page, names: readonly string[] = TEAM): Promise<void> {
  await page.getByRole('link', { name: /^(Elegir|Cambiar)$/ }).click();
  await pickTeam(page, names);
  await page.getByRole('button', { name: 'Confirmar equipo' }).click();
}

/** Dos jugadores en una sala 1 vs 1 con los equipos confirmados y la partida empezada. */
export async function startOnlineMatch(browser: Browser): Promise<[Player, Player, string]> {
  const host = await newPlayer(browser);
  const guest = await newPlayer(browser);
  const code = await createRoom(host.page, 'Anfitrion');
  await joinRoom(guest.page, code, 'Invitada');
  await Promise.all([
    confirmRoomTeam(host.page),
    confirmRoomTeam(guest.page, ['Tigre', 'Murciélago', 'Perezoso', 'Orangután']),
  ]);
  await expect(host.page).toHaveURL(/\/partida$/);
  await expect(guest.page).toHaveURL(/\/partida$/);
  return [host, guest, code];
}
