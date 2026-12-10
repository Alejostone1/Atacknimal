import { expect, playStep, startLocalMatch, test } from './helpers.ts';

// El resto de pruebas van sin animaciones para ser rápidas; aquí se juega con todas activadas.
test.use({ reducedMotion: 'no-preference' });

test.describe('con animaciones completas', () => {
  test('la portada se anima y el primer duelo se representa hasta el final', async ({ page }) => {
    test.slow();
    await page.goto('/');
    await expect(page.getByRole('link', { name: 'Jugar' })).toBeVisible();

    await startLocalMatch(page);
    const next = page.getByRole('button', { name: /^(Continuar|Ver resultado)$/ });
    for (let n = 0; !(await next.isVisible()); n++) await playStep(page, n);

    // La escena de combate (Phaser) dibuja en un lienzo y avisa al terminar: el botón se destaca.
    // Sin GPU y con otras pruebas a la vez, Phaser va más lento (no salta fotogramas).
    await expect(page.locator('canvas')).toBeVisible();
    await expect(next).toHaveClass(/btn--primary/, { timeout: 60_000 });
    await next.click();
    await expect(page.locator('canvas')).toHaveCount(0);
  });
});
