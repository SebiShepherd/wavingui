import { expect, test, type Page } from '@playwright/test';
import json from './states.json' with { type: 'json' };

/**
 * One narrow and one wide baseline per section of the gallery. A pull request
 * shows the changed ones before and after (`visual.pairs` in
 * kagami.config.mjs), and the whole gallery is 19000px tall: on a phone nobody
 * finds the change in that. `states.json` names the sections for both files: by
 * title, or by title and block where a section is too long for one picture.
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

/**
 * These pictures stand in pull requests, so they name no real site.
 * ponytail: rewritten here; goes once the breadcrumb's sample names an invented one.
 */
const withoutRealHosts = (page: Page) =>
  page.evaluate(() => {
    for (const label of document.querySelectorAll('nav a > span'))
      if (/\.wavingeye\.com$/.test(label.textContent ?? '')) label.textContent = 'shop.example.com';
  });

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

for (const [size, [width, height]] of Object.entries(SIZES)) {
  test.describe(`states @visual, ${size}`, () => {
    // A phone has no hover, and some states show only there: a list in selection mode.
    test.use({ viewport: { width, height }, hasTouch: size === 'narrow', isMobile: size === 'narrow' });
    for (const { state, title, block } of states) {
      test(`${state}, ${size}`, async ({ page }) => {
        await openGallery(page);
        await withoutRealHosts(page);
        const section = page
          .locator(SECTIONS)
          .filter({ has: page.locator(TITLE, { hasText: new RegExp(`^${title}$`) }) });
        await expect(section).not.toContainText('.wavingeye.com');
        const shot = block === null ? section : section.locator('> *').nth(block);
        await expect(shot).toHaveScreenshot(`${state}-${size}.png`, { animations: 'disabled' });
      });
    }
  });
}
