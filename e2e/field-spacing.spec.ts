import { expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';
import { fieldGaps, type FieldGap } from './field-gaps';

/**
 * Spec 0009: a text belongs to its field, so it stands closer to it than to
 * anything else, and never closer than its own lines stand to each other.
 */

/** Font metrics come rounded, so a tenth or two is not a distance. */
const NOISE = 0.5;

async function open(page: Page, theme: 'light' | 'dark' = 'light') {
  await page.addInitScript((t) => localStorage.setItem('wavingui.gallery.theme', t), theme);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'wavingui gallery' })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  // The auth frame fades in: at its first frame its labels are not visible yet.
  await page.evaluate(() => Promise.all(document.getAnimations().filter((x) => x.effect?.getTiming().iterations !== Infinity).map((x) => x.finished)));
}

function hold(gaps: readonly FieldGap[]) {
  for (const gap of gaps) {
    const where = `"${gap.text}" ${gap.side} ${gap.field}`;
    expect.soft(gap.distance, `${where}: closer than its own lines (${gap.lineGap})`).toBeGreaterThanOrEqual(gap.lineGap - NOISE);
    if (gap.bound && gap.group !== null) expect.soft(gap.group, `${where}: as close to what stands over it as to its field`).toBeGreaterThan(gap.distance);
  }
}

for (const width of [390, 1280]) {
  test(`no text sits closer to its field than its own lines, at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await open(page);
    const gaps = await fieldGaps(page);
    // The gallery has to hold the cases, or the rule is checked on nothing.
    const bound = gaps.filter((g) => g.bound);
    expect(bound.filter((g) => g.side === 'above').length).toBeGreaterThanOrEqual(8);
    expect(bound.filter((g) => g.side === 'below').length).toBeGreaterThanOrEqual(3);
    expect(bound.filter((g) => g.lines > 1).map((g) => g.side)).toEqual(expect.arrayContaining(['above', 'below']));
    hold(gaps);

    await page.getByRole('button', { name: 'Type to confirm' }).click();
    await page.getByRole('dialog').evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const inDialog = await fieldGaps(page, '[role=dialog]');
    expect(inDialog.map((g) => g.bound)).toEqual([true]);
    hold(inDialog);
  });
}

test('a notice keeps 16px to what stands above and below it', async ({ page }) => {
  await open(page);
  const gaps = await page.locator('[data-notice]').evaluateAll((all) =>
    all.flatMap((el) =>
      [el.previousElementSibling, el.nextElementSibling].filter((n) => n !== null).map((next) => {
        const [a, b] = [el.getBoundingClientRect(), next.getBoundingClientRect()];
        return Math.max(b.top - a.bottom, a.top - b.bottom);
      }),
    ),
  );
  expect(gaps.length).toBeGreaterThanOrEqual(8);
  expect(new Set(gaps.map(Math.round))).toEqual(new Set([16]));
});

test("a notice's icon stands on the middle of its first line, with one line and with several", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  const found = await page.locator('[data-notice]').evaluateAll((all) =>
    all.map((el) => {
      const range = document.createRange();
      range.selectNodeContents(el.querySelector('svg + div')!);
      const lines = [...range.getClientRects()].filter((r) => r.width > 2);
      const middle = (r: DOMRect) => (r.top + r.bottom) / 2;
      const icon = middle(el.querySelector('svg')!.getBoundingClientRect());
      // A host name is a box of its own on the line, a pixel off the words beside it; lines are 20px apart.
      const count = lines.map(middle).sort((a, b) => a - b).filter((y, i, all) => i === 0 || y - all[i - 1]! > 10).length;
      return { lines: count, action: !!el.querySelector('button'), toFirst: Math.abs(icon - middle(lines[0]!)), toBox: Math.abs(icon - middle(el.getBoundingClientRect())) };
    }),
  );
  expect(found.some((n) => n.lines === 1) && found.some((n) => n.lines > 1)).toBe(true);
  for (const { lines, action, toFirst, toBox } of found) {
    expect(toFirst).toBeLessThanOrEqual(1);
    // With one line the first line is the middle of the box.
    if (lines === 1 && !action) expect(toBox).toBeLessThanOrEqual(1);
  }
});

test('a long host name in a notice breaks only before its domain', async ({ page }) => {
  await open(page);
  const lines = await page.locator('[data-notice]', { hasText: 'photo-album.example-family.example' }).evaluate((el) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const byLine = new Map<number, string>();
    for (let node = walker.nextNode(); node; node = walker.nextNode())
      [...node.textContent!].forEach((letter, i) => {
        const range = document.createRange();
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const top = Math.round(range.getBoundingClientRect().top);
        byLine.set(top, (byLine.get(top) ?? '') + letter);
      });
    return [...byLine.values()].map((l) => l.trim());
  });
  expect(lines[0]).toBe('photo-album.');
  expect(lines[1]).toContain('example-family.example');
});

test('a label beside its field stays on its middle line', async ({ page }) => {
  await open(page);
  const middle = (el: Element) => {
    const box = el.getBoundingClientRect();
    return (box.top + box.bottom) / 2;
  };
  const field = page.getByRole('textbox', { name: 'Time zone, beside its field' });
  const beside = await field.locator('xpath=preceding-sibling::span').evaluate(middle);
  expect(Math.abs((await field.evaluate(middle)) - beside)).toBeLessThan(1);
});

for (const theme of ['light', 'dark'] as const) {
  test(`the scrim darkens the page in the ${theme} theme`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await open(page, theme);
    const opener = page.getByRole('button', { name: 'Type to confirm' });
    await opener.scrollIntoViewIfNeeded();
    // The page left of the panel: its ground and whatever stands on it.
    const light = async () => (await sharp(await page.screenshot({ clip: { x: 0, y: 0, width: 400, height: 720 } })).greyscale().stats()).channels[0]!.mean;
    const before = await light();
    await opener.click();
    const dialog = page.getByRole('dialog');
    await dialog.evaluate((el) => Promise.all([...el.getAnimations(), ...el.parentElement!.getAnimations()].map((a) => a.finished)));
    // 0.68 is what the lightest scrim in the research (Material 3, black at 32%) leaves of it.
    expect(await light()).toBeLessThan(before * 0.68);
  });
}
