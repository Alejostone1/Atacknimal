import { expect, test } from './helpers.ts';

test.describe('navegación', () => {
  test('la portada carga y lleva a cada sección', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/ATACKNIMAL/i);
    await expect(page.getByText('ALEJOSTONE')).toBeVisible();

    await page.getByRole('link', { name: 'Jugar' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Contra la IA' })).toBeVisible();
    await page.getByRole('link', { name: 'Volver' }).click();

    await page.getByRole('link', { name: 'Crear sala' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Crear sala' })).toBeVisible();
    await page.getByRole('link', { name: 'Volver' }).click();

    await page.getByRole('link', { name: 'Unirse' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Unirse a una sala' })).toBeVisible();
  });

  test('la colección muestra los 26 animales y se puede filtrar y buscar', async ({ page }) => {
    await page.goto('/coleccion');
    await expect(page.getByText('26 animales', { exact: true })).toBeVisible();

    await page.getByPlaceholder('Buscar por nombre o especie').fill('ardilla');
    await expect(page.getByText('1 animal', { exact: true })).toBeVisible();
    await page.getByRole('link', { name: /Ardilla/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Ardilla' })).toBeVisible();
    await expect(page.getByText('Sciurus vulgaris').first()).toBeVisible();

    await page.goto('/coleccion');
    await page.getByPlaceholder('Buscar por nombre o especie').fill('dragón');
    await expect(page.getByText('Ningún animal coincide con «dragón».')).toBeVisible();
    await page.getByRole('button', { name: 'Ver todos' }).click();
    await expect(page.getByText('26 animales', { exact: true })).toBeVisible();
  });

  test('créditos, ajustes y página no encontrada', async ({ page }) => {
    await page.goto('/creditos');
    await expect(page.getByRole('heading', { level: 1, name: 'Créditos' })).toBeVisible();
    await page.goto('/ajustes');
    await expect(page.getByRole('heading', { level: 1, name: 'Ajustes' })).toBeVisible();
    await page.goto('/no-existe');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Página no encontrada' }),
    ).toBeVisible();
    await page.getByRole('link', { name: 'Ir al inicio' }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test('una ficha inexistente o una partida sin empezar no rompen la app', async ({ page }) => {
    await page.goto('/coleccion/dragon');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.goto('/partida');
    await expect(page).toHaveURL(/\/$/);
    await page.goto('/jugar/listo');
    await expect(page).toHaveURL(/\/jugar\/equipo$/);
  });
});
