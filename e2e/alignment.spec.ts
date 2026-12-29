import { expect, test, type Page } from '@playwright/test';

/** Where something stands beside something of another height, measured (packet 0006). */
const open = async (page: Page, width: number) => {
  await page.setViewportSize({ width, height: 800 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
};
/** The middle of the first line of a text. */
const firstLine = (e: Element) => {
  const range = document.createRange();
  range.selectNodeContents(e);
  const { top, height } = range.getClientRects()[0]!;
  return top + height / 2;
};

test('a tile at the head of a stacked row keeps the distance to the line above that the row keeps to the one below', async ({ page }) => {
  await open(page, 390);
  const row = page.getByRole('list', { name: 'Sites', exact: true }).getByRole('listitem').nth(1);
  const [above, below] = await row.evaluate((li) => {
    const edge = li.getBoundingClientRect();
    const tile = li.querySelector('[role="img"]')!.getBoundingClientRect();
    const last = Math.max(...[...li.querySelectorAll('button, a')].map((b) => b.getBoundingClientRect().bottom));
    return [Math.round(tile.top - edge.top), Math.round(edge.bottom - last)];
  });
  expect(above).toBeGreaterThanOrEqual(12);
  expect(Math.abs(above! - below!)).toBeLessThanOrEqual(1);
});

test('the first line of a notice stands on the middle of the buttons beside it', async ({ page }) => {
  await open(page, 1280);
  const notice = page.locator('[data-notice]').filter({ has: page.getByRole('button', { name: 'Try again' }) }).first();
  const line = await notice.locator('.max-w-read').evaluate(firstLine);
  const button = (await notice.getByRole('button').boundingBox())!;
  expect(Math.abs(line - (button.y + button.height / 2))).toBeLessThanOrEqual(1);
});

for (const width of [390, 720, 1280]) {
  test(`the words of a notice keep a readable width beside or over its buttons, at ${width}px`, async ({ page }) => {
    await open(page, width);
    const found = await page.locator('[data-notice]:has(button)').evaluateAll((all) =>
      all.map((notice) => {
        const box = notice.getBoundingClientRect();
        const text = notice.querySelector('.max-w-read')!.getBoundingClientRect();
        const buttons = [...notice.querySelectorAll('button')].map((b) => b.getBoundingClientRect());
        return {
          box: Math.round(box.width),
          text: Math.round(text.width),
          buttons: buttons.length,
          longest: Math.max(...[...notice.querySelectorAll('button')].map((b) => b.textContent!.length)),
          inside: buttons.every((b) => b.left >= box.left && b.right <= box.right),
          apart: buttons.every((b) => b.top >= text.bottom || b.left >= text.right),
        };
      }),
    );
    // One long label and two, in a narrow box and in the width of the page.
    const long = found.filter((n) => n.longest >= 23);
    expect(long.filter((n) => n.box <= 320).map((n) => n.buttons)).toEqual(expect.arrayContaining([1, 2]));
    expect(long.some((n) => n.buttons === 2 && (width < 1280 || n.box > 600))).toBe(true);
    for (const n of found) {
      // About 25 characters, where a line still holds a few words.
      expect.soft(n.text, JSON.stringify(n)).toBeGreaterThanOrEqual(180);
      expect.soft(n.inside && n.apart, JSON.stringify(n)).toBe(true);
    }
  });
}

test('a description does not end in a line of one word', async ({ page }) => {
  await open(page, 1280);
  const p = page.locator('p.max-w-read').filter({ hasText: 'Every address the server answers' }).first();
  const last = await p.evaluate((e: HTMLElement) => {
    e.textContent = 'A session ends after thirty minutes without a word from you, and after twelve hours.';
    const width = (style: string) => {
      e.style.setProperty('text-wrap-style', style);
      const range = document.createRange();
      range.selectNodeContents(e);
      return [...range.getClientRects()].at(-1)!.width;
    };
    // First as it is, then as the browser breaks it by itself.
    return [width(''), width('auto')];
  });
  expect(last[0]!).toBeGreaterThan(last[1]! * 1.5);
});
