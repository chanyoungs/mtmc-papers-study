import { test, expect } from '@playwright/test';

test('renders the MTMC survey app and supports core interactions', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: /map the paper set/i })).toBeVisible();
  await expect(page.getByText('Geometry-grounded graph MTMC')).toBeVisible();

  await page.getByRole('button', { name: 'MTMC Association' }).click();
  await expect(page.getByLabel('paper landscape diagram')).toContainText('ReST');
  await expect(page.getByLabel('paper landscape diagram')).not.toContainText('MOTIP');

  await page.getByRole('cell', { name: 'One Graph' }).click();
  await expect(page.getByRole('complementary').getByRole('heading', { name: 'One Graph' })).toBeVisible();
  await expect(page.getByRole('complementary').getByText(/one shared graph/i)).toBeVisible();

  await page.getByLabel('World model').selectOption('3D / BEV');
  await page.getByLabel('Association').selectOption('Graph / GNN');
  await page.getByLabel('Memory').selectOption('Long-horizon graph');
  await page.getByLabel('Camera assumptions').selectOption('Calibrated');

  await expect(page.locator('.builder-results').getByText('MCBLT')).toBeVisible();
  await expect(page.locator('.builder-results').getByText(/4\/4 match|3\/4 match/)).toBeVisible();
  await expect(page.getByRole('heading', { name: /how to digest the set/i })).toBeVisible();
});
