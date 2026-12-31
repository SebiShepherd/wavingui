import { expect, test } from '@playwright/test';
import { textSizes } from './text-sizes';

/** Spec 0009: 12, 14, 16, 18 and 24px, and nothing that is read stands below 14. */
const STEPS = [12, 14, 16, 18, 24];
/** WCAG 1.4.8 asks for 80 and USWDS for 45 to 90; a measure in `ch` lands between them. */
const LONGEST_LINE = 90;

for (const width of [390, 1280]) {
  test(`every text takes a step of the scale, and a sentence at least 14px, at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    await page.locator('#galleryWrapped').waitFor();
    await page.evaluate(() => document.fonts.ready);
    // The auth frame fades in: at its first frame its labels are not visible yet.
    await page.evaluate(() => Promise.all(document.getAnimations().filter((x) => x.effect?.getTiming().iterations !== Infinity).map((x) => x.finished)));
    const texts = await textSizes(page);
    expect(texts.filter((t) => t.sentence).length).toBeGreaterThan(20);
    for (const { text, size, sentence, perLine, notice } of texts) {
      expect.soft(STEPS, `"${text}" is ${size}px`).toContain(size);
      if (!sentence) continue;
      expect.soft(size, `"${text}" is read, not glanced at`).toBeGreaterThanOrEqual(14);
      if (!notice) expect.soft(perLine, `"${text}": characters in a line`).toBeLessThanOrEqual(LONGEST_LINE);
    }
  });
}

test('running text of a document holds about 80 characters, a table keeps the width', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 844 });
  await page.goto('/');
  const prose = page.locator('.prose').first();
  await prose.waitFor();
  await page.evaluate(() => document.fonts.ready);
  const widths = await prose.evaluate((el) => {
    const p = document.createElement('p');
    p.textContent = 'The backup runs every night and keeps the last seven days, four weeks and six months. '.repeat(6).trim();
    el.append(p);
    const range = document.createRange();
    range.selectNodeContents(p);
    const lines = new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
    return { perLine: p.textContent!.length / lines, text: p.clientWidth, block: el.clientWidth };
  });
  expect(widths.perLine).toBeLessThanOrEqual(LONGEST_LINE);
  expect(widths.perLine).toBeGreaterThan(60);
  expect(widths.block).toBeGreaterThan(widths.text);
});
