import { expect, test, type Page } from '@playwright/test';
import json from './states.json' with { type: 'json' };

/**
 * `states.json` names the sections of the gallery, by title, or by title and
 * block where a section is too long for one picture. `draw-examples.mjs`
 * photographs each of them before and after a change.
 */
const states = Object.entries(json as unknown as Record<string, string | [string, number]>).map(
  ([state, at]) => ({ state, title: typeof at === 'string' ? at : at[0], block: typeof at === 'string' ? null : at[1] }),
);

const SIZES = { narrow: [390, 844], wide: [1280, 720] } as const;
const SECTIONS = '#gallery > div > section';
const TITLE = '> div:first-child > h2';

async function openGallery(page: Page) {
  await page.addInitScript(() => localStorage.setItem('wavingui.gallery.theme', 'light'));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'wavingui gallery' })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

test('every section of the gallery is a named state, in every block', async ({ page }) => {
  await openGallery(page);
  const sections = page.locator(SECTIONS);
  expect(await sections.locator(TITLE).allTextContents()).toEqual([...new Set(states.map((s) => s.title))]);
  for (const title of new Set(states.filter((s) => s.block).map((s) => s.title))) {
    const blocks = sections.filter({ has: page.getByRole('heading', { name: title, exact: true }) }).locator('> *');
    const named = states.filter((s) => s.title === title).map((s) => s.block);
    // The first child is the section's title.
    expect(named).toEqual(Array.from({ length: (await blocks.count()) - 1 }, (_, i) => i + 1));
  }
});

/**
 * The one state with a committed baseline. Naming it in `visual.pairs` is what
 * makes CI refuse a changed component without pictures: from the examples alone
 * kagami says so and lets it pass while `visual.examples.refuse` is not set.
 */
for (const [size, [width, height]] of Object.entries(SIZES)) {
  test.describe(`baseline @visual, ${size}`, () => {
    test.use({ viewport: { width, height }, hasTouch: size === 'narrow', isMobile: size === 'narrow' });
    test(`shell, ${size}`, async ({ page }) => {
      await openGallery(page);
      const shell = page.locator(SECTIONS).filter({ has: page.locator(TITLE, { hasText: /^Shell$/ }) });
      await expect(shell).toHaveScreenshot(`shell-${size}.png`, { animations: 'disabled' });
    });
  });
}
