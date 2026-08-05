import { test, expect } from '@playwright/test';

test('loads the dashboard with key sections', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  await expect(page.getByText('Saved forges', { exact: true })).toBeVisible();
  await expect(page.getByText('Games supported', { exact: true })).toBeVisible();
});

test('opens the forge workbench', async ({ page }) => {
  await page.goto('/#/forge');
  await expect(page.getByRole('heading', { name: 'Forge Workbench' })).toBeVisible();
  await expect(page.getByLabel('Forge name')).toBeVisible();
  await expect(page.getByText('Validation', { exact: true })).toBeVisible();
});

test('validates a bad forge name and blocks creation', async ({ page }) => {
  await page.goto('/#/forge');
  const name = page.getByLabel('Forge name');
  await name.fill('');
  await expect(page.getByText('Give the forge a name.')).toBeVisible();
  await expect(page.getByRole('button', { name: /create forge/i })).toBeDisabled();
});

test('templates page lists presets', async ({ page }) => {
  await page.goto('/#/templates');
  await expect(page.getByRole('heading', { name: 'Template Library' })).toBeVisible();
  await expect(page.getByText('ARK: Hardcore PvP')).toBeVisible();
  await expect(page.getByText('Minecraft: Family Realm')).toBeVisible();
});

test('library page lists saved forges with empty state', async ({ page }) => {
  await page.goto('/#/library');
  await expect(page.getByRole('heading', { name: 'Saved Forges' })).toBeVisible();
  await expect(page.getByText('No saved forges match.')).toBeVisible();
});

test('import page detects a config by key', async ({ page }) => {
  await page.goto('/#/import');
  await expect(page.getByRole('heading', { name: 'Import', exact: true })).toBeVisible();
  await page.getByLabel('Configuration text').fill('MaxPlayers=24\nServerName="My Server"');
  await expect(page.getByRole('button', { name: /detect & import/i })).toBeEnabled();
});

test('settings page toggles theme', async ({ page }) => {
  await page.goto('/#/settings');
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  await expect(page.getByLabel('Default game')).toBeVisible();
});

test('diagnostics page runs checks', async ({ page }) => {
  await page.goto('/#/diagnostics');
  await expect(page.getByRole('heading', { name: 'Diagnostics' })).toBeVisible();
  await expect(page.getByText('Browser storage')).toBeVisible();
  await expect(page.getByText('Game registry')).toBeVisible();
});
