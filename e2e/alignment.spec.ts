import { expect, test, type Page } from '@playwright/test';

/** Where something stands beside something of another height, measured (packet 0006). */
const open = async (page: Page, width: number) => {
  await page.setViewportSize({ width, height: 800 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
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

for (const width of [720, 1280]) {
  for (const buttons of [1, 2]) {
    test(`the words of a notice and ${buttons === 1 ? 'its button' : 'its two buttons'} share one middle, at ${width}px`, async ({ page }) => {
      await open(page, width);
      const label = buttons === 1 ? 'Try again' : 'Show outdated calendars';
      const notice = page.locator('[data-notice]').filter({ has: page.getByRole('button', { name: label }) }).first();
      const found = await notice.evaluate((box) => {
        const text = box.querySelector<HTMLElement>('svg + div')!;
        const middle = (rects: DOMRect[]) => (Math.min(...rects.map((r) => r.top)) + Math.max(...rects.map((r) => r.bottom))) / 2;
        const lines = () => {
          const range = document.createRange();
          range.selectNodeContents(text);
          return [...range.getClientRects()];
        };
        text.textContent = 'The room is taken.';
        const out: { lines: number; toButtons: number; toBox: number; iconToFirst: number }[] = [];
        // One word more at a time, and measured at the first text of one, two and three lines.
        for (let words = 0; out.length < 3 && words < 200; words++) {
          if (lines().length === out.length + 1) {
            const words = middle(lines());
            out.push({
              lines: lines().length,
              toButtons: Math.abs(words - middle([...box.querySelectorAll('button')].map((b) => b.getBoundingClientRect()))),
              toBox: Math.abs(words - middle([box.getBoundingClientRect()])),
              iconToFirst: Math.abs(middle([box.querySelector('svg')!.getBoundingClientRect()]) - middle([lines()[0]!])),
            });
          }
          text.textContent += ' again';
        }
        return { buttons: box.querySelectorAll('button').length, out };
      });
      expect(found.buttons).toBe(buttons);
      expect(found.out.map((n) => n.lines)).toEqual([1, 2, 3]);
      for (const n of found.out) {
        expect.soft(n.toButtons, `words to buttons: ${JSON.stringify(n)}`).toBeLessThanOrEqual(1);
        expect.soft(n.toBox, `words to box: ${JSON.stringify(n)}`).toBeLessThanOrEqual(1);
        expect.soft(n.iconToFirst, `icon to first line: ${JSON.stringify(n)}`).toBeLessThanOrEqual(1);
      }
    });
  }
}

test('the words of a notice take the width of the box, and none stands alone on the last line', async ({ page }) => {
  await open(page, 1280);
  const found = await page.locator('[data-notice]:not(:has(button))').first().evaluate((box: HTMLElement) => {
    const text = box.querySelector<HTMLElement>('svg + div')!;
    const range = document.createRange();
    // Words per line, by the top of each.
    const lines = (style: string) => {
      text.style.setProperty('text-wrap-style', style);
      const count = new Map<number, number>();
      let at = 0;
      for (const word of text.textContent!.split(' ')) {
        range.setStart(text.firstChild!, at);
        range.setEnd(text.firstChild!, at + word.length);
        const top = Math.round(range.getBoundingClientRect().top);
        count.set(top, (count.get(top) ?? 0) + 1);
        at += word.length + 1;
      }
      return [...count.values()];
    };
    const out = { breaksEarly: [] as number[], alone: 0, aloneByItself: 0 };
    text.textContent = 'The service has not answered for five minutes. What is shown may be out of date, and changes are not saved until it is back.';
    text.style.whiteSpace = 'nowrap';
    range.selectNodeContents(text);
    // The words in one line, and what stands beside them: paddings, icon and gap.
    const whole = Math.ceil(range.getBoundingClientRect().width) + 28 + 16 + 8;
    text.style.whiteSpace = '';
    for (let width = 260; width <= box.parentElement!.clientWidth; width += 4) {
      box.style.width = `${width}px`;
      if (width > whole && lines('').length > 1) out.breaksEarly.push(width);
      if (lines('').length > 1 && lines('').at(-1) === 1) out.alone += 1;
      if (lines('auto').length > 1 && lines('auto').at(-1) === 1) out.aloneByItself += 1;
    }
    return { ...out, tried: box.parentElement!.clientWidth > whole };
  });
  expect(found.tried, 'the page is wider than the words').toBe(true);
  expect(found.breaksEarly, 'widths where the words wrap though they fit in one line').toEqual([]);
  expect(found.aloneByItself, 'the browser alone leaves one').toBeGreaterThan(0);
  expect(found.alone).toBe(0);
});

for (const width of [390, 720, 1280]) {
  test(`the words of a notice keep a readable width beside or over its buttons, at ${width}px`, async ({ page }) => {
    await open(page, width);
    const found = await page.locator('[data-notice]:has(button)').evaluateAll((all) =>
      all.map((notice) => {
        const box = notice.getBoundingClientRect();
        const text = notice.querySelector('svg + div')!.getBoundingClientRect();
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
