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
  await expect(page.getByRole('heading', { name: /high-level architecture/i })).toBeVisible();
  await page.locator('.architecture-panel').scrollIntoViewIfNeeded();
  await expect(page.getByTestId('architecture-node-Backbones')).toBeVisible();
  await expect(page.getByTestId('architecture-node-Training Data')).toBeVisible();
  const architectureNode = page.getByTestId('architecture-node-Dynamic spatiotemporal GNN');
  const nodeBox = await architectureNode.boundingBox();
  expect(nodeBox).not.toBeNull();
  const hoverPoints = [
    [(nodeBox?.x ?? 0) + (nodeBox?.width ?? 0) / 2, (nodeBox?.y ?? 0) + (nodeBox?.height ?? 0) / 2],
    [(nodeBox?.x ?? 0) + 6, (nodeBox?.y ?? 0) + (nodeBox?.height ?? 0) / 2],
    [(nodeBox?.x ?? 0) + (nodeBox?.width ?? 0) - 6, (nodeBox?.y ?? 0) + (nodeBox?.height ?? 0) / 2],
    [(nodeBox?.x ?? 0) + (nodeBox?.width ?? 0) / 2, (nodeBox?.y ?? 0) + 6],
    [(nodeBox?.x ?? 0) + (nodeBox?.width ?? 0) / 2, (nodeBox?.y ?? 0) + (nodeBox?.height ?? 0) - 6],
  ];
  for (const [x, y] of hoverPoints) {
    await page.mouse.move(x, y);
    await expect(page.getByRole('tooltip').filter({ hasText: /one shared graph|fully differentiable dynamic spatiotemporal gnn/i }).first()).toBeVisible();
  }
  await expect(page.locator('.architecture-inspector p')).toContainText(/fully differentiable dynamic spatiotemporal gnn/i);
  await page.getByRole('button', { name: /expand one graph architecture diagram/i }).click();
  const dialog = page.getByRole('dialog', { name: /one graph detailed architecture/i });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByTestId('architecture-node-Long-horizon memory')).toBeVisible();
  const detailedBox = await dialog.locator('.architecture-canvas.detailed').boundingBox();
  expect(detailedBox?.width ?? 0).toBeGreaterThan(400);
  await page.getByRole('button', { name: 'Close' }).click();
  await expect(dialog).toBeHidden();

  await page.getByLabel('World model').selectOption('3D / BEV');
  await page.getByLabel('Association family').selectOption('Graph / GNN');
  await page.getByLabel('Memory design').selectOption('Long-horizon graph');
  await page.getByLabel('Camera assumptions').selectOption('Calibrated');

  await expect(page.locator('.builder-results').getByText('MCBLT')).toBeVisible();
  await expect(page.locator('.builder-results').getByText(/4\/4 match|3\/4 match/)).toBeVisible();
  await expect(page.getByRole('heading', { name: /how to digest the set/i })).toBeVisible();
});
