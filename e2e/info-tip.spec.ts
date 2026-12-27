import { expect, test, type Page } from '@playwright/test';

/** Spec 0009, part 3: a toggletip, for a pointer, a finger and a keyboard. */

async function open(page: Page, width = 390) {
  await page.setViewportSize({ width, height: 844 });
  await page.goto('/');
  const button = page.getByRole('button', { name: 'About New site' });
  await button.scrollIntoViewIfNeeded();
  await page.evaluate(() => document.fonts.ready);
  return { button, panel: page.locator('body > [role=group]').filter({ hasText: 'DNS record is set for you' }) };
}

test('it opens by click and stays until it is closed', async ({ page }) => {
  const { button, panel } = await open(page);
  await button.hover();
  await expect(panel, 'a pointer passing by opens nothing').toHaveCount(0);
  await button.click();
  await expect(panel).toBeVisible();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await page.mouse.move(5, 5);
  await panel.click();
  await expect(panel, 'reading it with the pointer keeps it').toBeVisible();
  await button.click();
  await expect(panel).toHaveCount(0);
  await button.click();
  await page.mouse.click(5, 5);
  await expect(panel, 'a press elsewhere closes it').toHaveCount(0);
});

test('the keyboard opens and closes it, and the focus stays on its button', async ({ page }) => {
  const { button, panel } = await open(page);
  await button.focus();
  for (const key of ['Enter', 'Space']) {
    await page.keyboard.press(key);
    await expect(panel).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(panel).toHaveCount(0);
    await expect(button).toBeFocused();
  }
});

test('a finger opens it, and the panel stays inside the phone', async ({ browser }) => {
  for (const width of [320, 390]) {
    const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width, height: 700 } });
    const page = await context.newPage();
    await page.goto('/');
    // The button is pushed to the right edge, where a panel that starts at its left side has no room.
    const button = page.getByRole('button', { name: 'About New site' });
    await button.evaluate((el) => (el.closest<HTMLElement>('.field-head')!.style.justifyContent = 'space-between'));
    await button.scrollIntoViewIfNeeded();
    await button.tap();
    const panel = page.locator('body > [role=group]').filter({ hasText: 'DNS record is set for you' });
    await expect(panel).toBeVisible();
    // Placed again once it is measured, a frame later.
    await expect.poll(async () => { const b = (await panel.boundingBox())!; return b.x >= 8 && b.x + b.width <= width - 8 && b.y >= 0 && b.y + b.height <= 700; }).toBe(true);
    await context.close();
  }
});

test('its target is at least 24px, it adds no height to its line, and its words are announced once', async ({ page }) => {
  const { button } = await open(page);
  const box = (await button.boundingBox())!;
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(24);
  const line = (await page.locator('.field-head').first().boundingBox())!;
  expect(line.height).toBeLessThanOrEqual(20);
  // Its target does not reach into the field below.
  const field = (await page.locator('#galleryExplained').boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(field.y);
  const said = button.locator('xpath=following-sibling::*[@role="status"]');
  await expect(said, 'the live region is there before it speaks').toHaveText('');
  await button.click();
  await expect(said).toContainText('DNS record is set for you');
  await expect(page.locator('body > [role=group] > [aria-hidden=true]')).toHaveCount(1);
});

test('at the end of a sentence it adds no height to the paragraph', async ({ page }) => {
  await page.goto('/');
  const lead = page.locator('p', { hasText: 'What each app and site may take from your day.' }).first();
  await expect(lead.getByRole('button', { name: 'About Limits' })).toBeVisible();
  expect((await lead.boundingBox())!.height).toBe(24);
});

test('inside a dialog, Escape closes the explanation first and the dialog second', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Type to confirm' }).click();
  const dialog = page.getByRole('dialog');
  const tip = dialog.getByRole('button', { name: 'About What is deleted' });
  await tip.click();
  await expect(tip).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(tip).toHaveAttribute('aria-expanded', 'false');
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
});
