import { RECONNECT_GRACE_SECONDS } from '../playwright.config.ts';
import { closePlayers, expect, playDuels, playToEnd, startOnlineMatch, test } from './helpers.ts';

/** Número del duelo en curso que muestra la cabecera. */
function duelNumber(text: string | null): number {
  return Number(text?.match(/\d+/)?.[0] ?? '0');
}

test.describe('red y reconexión', () => {
  test('recargar en mitad de la partida vuelve a la misma partida', async ({ browser }) => {
    const [host, guest, code] = await startOnlineMatch(browser);
    // La invitada juega por su cuenta; el anfitrión, hasta que haya algún duelo en el registro.
    void playToEnd(guest.page).catch(() => undefined);
    await playDuels(host.page, 1);
    const before = duelNumber(await host.page.getByText(/^Duelo \d+/).textContent());

    await host.page.reload();
    await expect(host.page.getByText(`Online · Sala ${code}`)).toBeVisible();
    // La misma partida (la invitada puede haber cerrado un duelo más mientras tanto).
    const after = duelNumber(await host.page.getByText(/^Duelo \d+/).textContent());
    expect(after).toBeGreaterThanOrEqual(before);
    expect(after).toBeLessThanOrEqual(before + 1);
    await expect(host.page.getByText(/^Registro del combate \(\d+\)/)).toBeVisible();
    await closePlayers(host, guest);
  });

  test('si sale de la página un momento, el rival lo ve y la partida sigue al volver', async ({
    browser,
  }) => {
    const [host, guest] = await startOnlineMatch(browser);
    // Salir de la web (otra app, otra página) corta la conexión; la sesión sigue en la pestaña.
    await guest.page.goto('about:blank');
    await expect(host.page.getByText(/Invitada se ha desconectado\./)).toBeVisible();

    await guest.page.goBack();
    await expect(guest.page.getByText(/^Duelo \d+/)).toBeVisible();
    await expect(host.page.getByText(/Invitada se ha desconectado\./)).toBeHidden();
    await closePlayers(host, guest);
  });

  test('quien no vuelve a tiempo pierde por abandono', async ({ browser }) => {
    const [host, guest] = await startOnlineMatch(browser);
    await guest.page.close();
    await expect(host.page.getByText(/Si no vuelve a tiempo, ganáis por abandono\./)).toBeVisible();
    await expect(host.page.getByRole('heading', { level: 1, name: '¡Victoria!' })).toBeVisible({
      timeout: (RECONNECT_GRACE_SECONDS + 15) * 1000,
    });
    await closePlayers(host, guest);
  });
});
