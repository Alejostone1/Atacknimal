import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, playStep, startLocalMatch, test } from './helpers.ts';

/** Problemas graves o críticos de accesibilidad (WCAG 2.1 A y AA) en la pantalla actual. */
async function violations(page: Page): Promise<string[]> {
  // Las cartas entran con un fundido (estilo en línea de Motion): el contraste se mide cuando
  // ya son opacas. Otros elementos son translúcidos a propósito y no cuentan.
  await page.waitForFunction(() =>
    [...document.querySelectorAll('main li[style*="opacity"]')].every(
      (el) => getComputedStyle(el).opacity === '1',
    ),
  );
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  return result.violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map(
      (v) =>
        `${v.id}: ${v.help} (${String(v.nodes.length)}) → ${v.nodes[0]?.target.join(' ') ?? ''}`,
    );
}

test.describe('accesibilidad', () => {
  for (const [name, path] of [
    ['portada', '/'],
    ['contra la IA', '/jugar'],
    ['elegir equipo', '/jugar/equipo'],
    ['colección', '/coleccion'],
    ['ficha de animal', '/coleccion/red-squirrel'],
    ['crear sala', '/sala'],
    ['ajustes', '/ajustes'],
    ['créditos', '/creditos'],
  ] as const) {
    test(`sin problemas graves: ${name}`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
      expect(await violations(page)).toEqual([]);
    });
  }

  test('sin problemas graves: ataque, defensa y resultado de un duelo', async ({ page }) => {
    await startLocalMatch(page);
    // Empieza atacando uno u otro al azar: se revisa el panel que toque.
    await expect(
      page.getByText('Tu turno: ataca').or(page.getByText('Te atacan', { exact: true })),
    ).toBeVisible();
    expect(await violations(page)).toEqual([]);
    const next = page.getByRole('button', { name: /^(Continuar|Ver resultado)$/ });
    for (let n = 0; !(await next.isVisible()); n++) await playStep(page, n);
    expect(await violations(page)).toEqual([]);
  });
});
