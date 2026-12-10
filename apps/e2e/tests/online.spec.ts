import {
  closePlayers,
  concede,
  confirmRoomTeam,
  createRoom,
  expect,
  joinRoom,
  newPlayer,
  playDuels,
  playToEnd,
  startOnlineMatch,
  test,
  type Outcome,
} from './helpers.ts';

/** Resultados que pueden ver dos rivales: uno gana y otro pierde, o empatan. */
function complementary(outcomes: readonly Outcome[]): boolean {
  const wins = outcomes.filter((o) => o === '¡Victoria!').length;
  const losses = outcomes.filter((o) => o === 'Derrota').length;
  return outcomes.every((o) => o === 'Empate') || wins === losses;
}

test.describe('salas online', () => {
  // Dos o cuatro navegadores jugando a la vez: tardan más que el resto.
  test.slow();

  // Las partidas completas ya las juega el test del servidor con 4 clientes (server.test.ts);
  // aquí se juegan duelos reales en el navegador y se termina abandonando, que es más rápido.
  test('1 vs 1: se juegan duelos, uno abandona y cada uno ve su resultado', async ({ browser }) => {
    const [host, guest, code] = await startOnlineMatch(browser);
    await expect(host.page.getByText(`Online · Sala ${code}`)).toBeVisible();
    await expect(guest.page.getByRole('region', { name: 'Rival · Anfitrion' })).toBeVisible();

    const guestOutcome = playToEnd(guest.page);
    await playDuels(host.page, 3);
    await concede(host.page);
    expect(await guestOutcome).toBe('¡Victoria!');

    await host.page.getByRole('link', { name: 'Volver al inicio' }).click();
    await expect(host.page).toHaveURL(/\/$/);
    await closePlayers(host, guest);
  });

  test('la sala muestra código y QR, y se llena al entrar el rival', async ({ browser }) => {
    const host = await newPlayer(browser);
    const code = await createRoom(host.page, 'Anfitrion');
    await expect(host.page.getByRole('img', { name: /QR/ })).toBeVisible();
    await expect(host.page.getByText('Esperando rival')).toBeVisible();

    const guest = await newPlayer(browser);
    // La vista previa del enlace dice si hay sitio antes de entrar.
    await guest.page.goto(`/sala/${code}`);
    await expect(guest.page.getByText(/1\/2 jugadores\. ¡Hay sitio!/)).toBeVisible();
    await guest.page.getByLabel('Tu apodo').fill('Invitada');
    await guest.page.getByRole('button', { name: 'Entrar en la sala' }).click();

    await expect(host.page.getByText('Invitada', { exact: true })).toBeVisible();
    await expect(host.page.getByText('¡Sala completa! A elegir equipo.')).toBeVisible();
    await closePlayers(host, guest);
  });

  test('errores al unirse: sala inexistente, código corto, sala llena y apodo vacío', async ({
    browser,
  }) => {
    const host = await newPlayer(browser);
    const guest = await newPlayer(browser);
    const third = await newPlayer(browser);
    const code = await createRoom(host.page, 'Anfitrion');
    await joinRoom(guest.page, code, 'Invitada');

    const page = third.page;
    await page.goto('/sala/ZZZZZZ');
    await expect(page.getByText('La sala ZZZZZZ ya no existe', { exact: false })).toBeVisible();

    await page.goto('/sala?modo=unirse');
    await page.getByLabel('Tu apodo').fill('Tercero');
    await page.getByLabel('Código de la sala').fill('ABC');
    await page.getByRole('button', { name: 'Entrar en la sala' }).click();
    await expect(page.getByText('El código tiene 6 caracteres, por ejemplo 7F3K2J.')).toBeVisible();

    await page.goto(`/sala/${code}`);
    await expect(page.getByText(/Ya empezó o está completa\./)).toBeVisible();
    await page.getByLabel('Tu apodo').fill('Tercero');
    await page.getByRole('button', { name: 'Entrar en la sala' }).click();
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1, name: 'Unirse a una sala' })).toBeVisible();

    await page.getByLabel('Tu apodo').fill('   ');
    await page.getByRole('button', { name: 'Entrar en la sala' }).click();
    await expect(page.getByRole('alert')).toBeVisible();
    await closePlayers(host, guest, third);
  });

  test('si el anfitrión sale antes de empezar, la sala se cierra para el otro', async ({
    browser,
  }) => {
    const host = await newPlayer(browser);
    const guest = await newPlayer(browser);
    const code = await createRoom(host.page, 'Anfitrion');
    await joinRoom(guest.page, code, 'Invitada');
    await host.page.getByRole('button', { name: 'Salir de la sala' }).click();
    await expect(host.page).toHaveURL(/\/$/);
    await expect(guest.page.getByText(/La sala se cerró/)).toBeVisible();
    await guest.page.getByRole('button', { name: 'Volver al inicio' }).click();
    await expect(guest.page).toHaveURL(/\/$/);
    await closePlayers(host, guest);
  });

  test('2 vs 2: cuatro jugadores en dos equipos; si uno abandona, pierde su equipo', async ({
    browser,
  }) => {
    const players = await Promise.all([1, 2, 3, 4].map(() => newPlayer(browser)));
    const [first, ...others] = players;
    if (first === undefined) throw new Error('Sin jugadores');
    const code = await createRoom(first.page, 'Uno', '2 vs 2');
    for (const [i, { page }] of others.entries()) {
      await joinRoom(page, code, ['Dos', 'Tres', 'Cuatro'][i] ?? 'Otro');
    }
    for (const { page } of players) {
      await expect(page.getByRole('heading', { level: 3, name: /Equipo A/ })).toBeVisible();
      await expect(page.getByRole('heading', { level: 3, name: /Equipo B/ })).toBeVisible();
    }

    // Cada jugador aporta 2 animales; ninguno se repite.
    const picks = [
      ['León', 'Orca'],
      ['Colibrí', 'Ardilla'],
      ['Tigre', 'Murciélago'],
      ['Perezoso', 'Orangután'],
    ];
    await Promise.all(players.map(({ page }, i) => confirmRoomTeam(page, picks[i])));
    for (const { page } of players) await expect(page).toHaveURL(/\/partida$/);
    await expect(first.page.getByRole('region', { name: /^Compañero · / })).toBeVisible();

    const rest = Promise.all(others.map(({ page }) => playToEnd(page)));
    await playDuels(first.page, 2);
    await concede(first.page);
    const outcomes = ['Derrota' as const, ...(await rest)];
    expect(complementary(outcomes), outcomes.join(' / ')).toBe(true);
    expect(outcomes.filter((o) => o === 'Derrota')).toHaveLength(2);
    await closePlayers(...players);
  });
});
