import {
  animalCard,
  expect,
  pickTeam,
  playStep,
  playToEnd,
  startLocalMatch,
  test,
} from './helpers.ts';

test.describe('partida contra la IA', () => {
  test('se juega completa hasta el resultado final', async ({ page }) => {
    // Una partida entera son unos 25 duelos: en un celular emulado sin GPU tarda más.
    test.slow();
    await startLocalMatch(page, 'Fácil');
    await expect(page.getByText('Contra la IA · Fácil')).toBeVisible();
    const outcome = await playToEnd(page);
    expect(['¡Victoria!', 'Derrota', 'Empate']).toContain(outcome);
    await expect(page.getByText('Duelos', { exact: true })).toBeVisible();

    // "Jugar otra vez" empieza una partida nueva con el mismo equipo.
    await page.getByRole('button', { name: 'Jugar otra vez' }).click();
    await expect(page.getByText(/^Duelo 1/)).toBeVisible();
  });

  test('la IA Difícil también termina la partida', async ({ page }) => {
    test.slow();
    await startLocalMatch(page, 'Difícil');
    expect(['¡Victoria!', 'Derrota', 'Empate']).toContain(await playToEnd(page));
  });

  test('abandonar cuenta como derrota', async ({ page }) => {
    await startLocalMatch(page);
    await playStep(page, 0);
    await page.getByRole('button', { name: 'Abandonar' }).click();
    await page.getByRole('button', { name: 'Seguir' }).click();
    await expect(page.getByRole('button', { name: 'Abandonar' })).toBeVisible();
    await page.getByRole('button', { name: 'Abandonar' }).click();
    await page.getByRole('button', { name: 'Sí, abandonar' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Derrota' })).toBeVisible();
    await page.getByRole('link', { name: 'Volver al inicio' }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test('el equipo no admite más de 4 animales y se puede quitar uno', async ({ page }) => {
    await page.goto('/jugar/equipo');
    await expect(page.getByRole('button', { name: 'Elige 4 animales más' })).toBeDisabled();
    await pickTeam(page);
    await page.goto('/jugar/equipo');
    // Con el equipo completo, el resto de cartas no se pueden añadir.
    const extra = animalCard(page, 'Tigre');
    await expect(extra).toHaveAttribute('aria-disabled', 'true');
    await page.getByRole('button', { name: 'Quitar León del equipo' }).click();
    await expect(page.getByRole('button', { name: 'Elige 1 animal más' })).toBeDisabled();
    await extra.click();
    await expect(page.getByRole('link', { name: 'Confirmar equipo' })).toBeVisible();
  });
});
