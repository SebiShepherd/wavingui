import { expect, test, type Page } from '@playwright/test';

/** The file manager parts (spec 0001, v0.9.0), at a phone's and a laptop's widths, in both themes. */

async function open(page: Page, width: number, theme: 'light' | 'dark') {
  await page.setViewportSize({ width, height: 900 });
  await page.addInitScript((t) => localStorage.setItem('wavingui.gallery.theme', t), theme);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Files', exact: true })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await page.getByRole('list', { name: 'Files in lab.sunny.example' }).scrollIntoViewIfNeeded();
}

const LONGEST = /^our-wheelbarrow-old-tin-pot/;

for (const theme of ['light', 'dark'] as const) {
  for (const width of [390, 1024, 1280] as const) {
    test(`a folder's entries at ${width}, ${theme}`, async ({ page }) => {
      await open(page, width, theme);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), 'the page scrolls sideways').toBe(width);

      const list = page.getByRole('list', {
        name: 'Files in lab.sunny.example',
      });
      const rows = list.getByRole('listitem');
      expect(await rows.count()).toBe(7);
      const parts = await rows.evaluateAll((items) =>
        items.map((li) => {
          const box = (el: Element | null | undefined) => el?.getBoundingClientRect();
          const name = li.children[1]!;
          const range = document.createRange();
          range.selectNodeContents(name);
          const lines = [...range.getClientRects()];
          const buttons = [...li.querySelectorAll('button')];
          return {
            text: name.textContent ?? '',
            nameRight: Math.max(...lines.map((r) => r.right)),
            nameBottom: box(name)!.bottom,
            row: box(li)!,
            firstButton: box(buttons[0])!,
            lastButton: box(buttons.at(-1))!,
            date: box(li.children[2]?.lastElementChild ?? li.children[3])!,
          };
        }),
      );
      for (const p of parts) {
        // Nothing runs out of its row or under another part.
        expect(p.nameRight, p.text).toBeLessThanOrEqual(p.row.right - 16 + 0.5);
        if (width === 390) {
          expect(p.firstButton.top, `${p.text}: actions under the name`).toBeGreaterThanOrEqual(p.nameBottom);
          expect(p.date.top, `${p.text}: date under the name`).toBeGreaterThanOrEqual(p.nameBottom - 0.5);
        } else {
          expect(p.nameRight, `${p.text}: name clear of the date`).toBeLessThanOrEqual(p.date.left);
        }
      }
      if (width !== 390) {
        // Columns: delete ends at the same x and the date starts at the same x in every row.
        expect(new Set(parts.map((p) => Math.round(p.lastButton.right))).size).toBe(1);
        expect(new Set(parts.map((p) => Math.round(p.date.left))).size).toBe(1);
      }

      // The longest name breaks only after a dot or a hyphen, never mid word.
      const longest = list.getByRole('listitem').filter({ hasText: LONGEST }).locator('span.font-medium');
      const lines = await longest.evaluate((el) => {
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        const out: { text: string; top: number }[] = [];
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const text = node.textContent ?? '';
          for (let i = 0; i < text.length; i++) {
            const r = document.createRange();
            r.setStart(node, i);
            r.setEnd(node, i + 1);
            const top = Math.round(r.getBoundingClientRect().top);
            if (!out.length || out.at(-1)!.top !== top) out.push({ text: '', top });
            out.at(-1)!.text += text[i];
          }
        }
        return out.map((l) => l.text);
      });
      for (const line of lines.slice(0, -1)) expect(/[.-]$/.test(line), line).toBe(true);
      if (width === 390) expect(lines.length).toBeGreaterThan(1);
    });

    test(`a deep path at ${width}, ${theme}`, async ({ page }) => {
      await open(page, width, theme);
      const nav = page.getByRole('navigation', {
        name: 'Path, deep',
        exact: true,
      });
      await expect(nav.locator('[aria-current="page"]')).toHaveText('FinalDraft');
      const links = nav.getByRole('link');
      if (width === 390) {
        // Folded: the site, the ellipsis, the parent, the current folder.
        await expect(links).toHaveCount(2);
        await expect(nav.getByText('…')).toBeVisible();
      } else {
        await expect(links).toHaveCount(16);
        await expect(nav.getByText('…')).toBeHidden();
      }
      // The phone-wide sample folds at every window width.
      await expect(page.getByRole('navigation', { name: 'Path, deep, phone wide' }).getByRole('link')).toHaveCount(2);
    });
  }
}

/*
 * The row's own padding comes out of the list's edge tracks (each row is a
 * subgrid), so a first track of a fixed 32px left the kind tile only 18px and
 * the tile ran 2px under the name. Measured on the list's own width, because that
 * is what switches the layout: a phone, a tablet and a laptop content area.
 */
for (const width of [358, 700, 1000] as const) {
  test(`the kind tile stands 12px before the name in a list ${width}px wide`, async ({ page }) => {
    await open(page, 1280, 'light');
    const list = page.getByRole('list', { name: 'Files in lab.sunny.example' });
    const rows = await list.evaluate((ul, px) => {
      ul.parentElement!.style.width = `${px}px`;
      return [...ul.children].map((li) => {
        const row = li.getBoundingClientRect();
        const tile = li.querySelector('[role="img"]')!.getBoundingClientRect();
        const name = li.children[1]!.getBoundingClientRect();
        return { text: li.children[1]!.textContent, lead: tile.left - row.left, tile: tile.width, gap: name.left - tile.right };
      });
    }, width);
    expect(rows).toHaveLength(7);
    for (const row of rows) {
      expect(row.lead, `${row.text}: the row's edge to the tile`).toBeCloseTo(16, 0);
      expect(row.tile, `${row.text}: the tile`).toBeCloseTo(32, 0);
      expect(row.gap, `${row.text}: the tile to the name`).toBeCloseTo(12, 0);
    }
  });
}

test('the upload button is reached by keyboard, opens the picker, keeps focus and hands over the files', async ({
  page,
}) => {
  await open(page, 1280, 'light');
  const button = page.getByRole('button', { name: 'Upload files' }).first();
  const input = page.locator('input[type=file]').first();
  // The kit's part is to open the native picker; Chromium's own dialog event is
  // unreliable when several tests open one in a row, so the click is counted.
  await input.evaluate((el) => el.addEventListener('click', () => el.setAttribute('data-opened', 'yes')));
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(input).toHaveAttribute('data-opened', 'yes');
  expect(await input.evaluate((el) => (el as HTMLInputElement).multiple)).toBe(true);
  await input.setInputFiles([{ name: 'about.html', mimeType: 'text/html', buffer: Buffer.from('<p>hi</p>') }]);
  // Focus stays on the button (Carbon); `busy` itself is checked under v0.7.2.
  await expect(button).toBeFocused();
  await expect(page.getByRole('list', { name: 'Dropped' })).toContainText('about.html');
  // Cleared, so the same file can be chosen again.
  expect(await input.inputValue()).toBe('');
});

test('files dropped on the list arrive; the frame shows only while they are over it', async ({ page }) => {
  await open(page, 1280, 'dark');
  const list = page.getByRole('list', { name: 'Files in lab.sunny.example' });
  const data = await page.evaluateHandle(() => {
    const dt = new DataTransfer();
    dt.items.add(new File(['x'], 'logo.svg', { type: 'image/svg+xml' }));
    return dt;
  });
  await list.dispatchEvent('dragenter', { dataTransfer: data });
  await expect(page.getByText('Drop to upload to lab.sunny.example')).toBeVisible();
  await list.dispatchEvent('drop', { dataTransfer: data });
  await expect(page.getByText('Drop to upload to lab.sunny.example')).toBeHidden();
  await expect(page.getByRole('list', { name: 'Dropped' })).toContainText('logo.svg');
});

test('an upload line says how far it is, that it arrived, or why it failed', async ({ page }) => {
  await open(page, 390, 'light');
  const uploads = page.getByRole('list', { name: 'Uploads' });
  await expect(uploads.getByRole('progressbar', { name: 'hero.webp' })).toHaveJSProperty('value', 0.42);
  await expect(uploads.getByRole('alert')).toHaveCount(2);
  await expect(uploads.getByRole('button', { name: 'Remove x.php' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

/** A selection: the box is hit in 44px, and it moves nothing but itself. */
for (const width of [390, 1280] as const) {
  test(`boxes to select several at ${width}`, async ({ page }) => {
    await open(page, width, 'light');
    const list = page.getByRole('list', { name: 'Files, two selected' });
    await list.scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const rows = list.getByRole('listitem');
    await expect(rows).toHaveCount(8);
    await expect(list.getByRole('checkbox')).toHaveCount(7);
    await expect(page.getByRole('toolbar', { name: 'Actions for 2/7 selected' })).toBeVisible();
    // Its own actions are out of reach while the bar is there.
    await expect(rows.first().locator('[inert] button')).toHaveCount(2);

    // Boxes, tiles and names line up, also in the entry without a box; the tile is as far from the name as without boxes.
    const left = await rows.evaluateAll((items) =>
      items.map((li) => {
        const x = (el: Element) => Math.round(el.getBoundingClientRect().left);
        const tile = li.querySelector('[role="img"]')!;
        return { tile: x(tile), gap: Math.round(li.querySelector('.font-medium')!.getBoundingClientRect().left - tile.getBoundingClientRect().right) };
      }),
    );
    expect(new Set(left.map((l) => l.tile)).size).toBe(1);
    expect(new Set(left.map((l) => l.gap)).size).toBe(1);

    // 21px from the middle of the box still hit it, in every direction.
    const box = rows.first().getByRole('checkbox');
    await rows.first().evaluate((li) => li.scrollIntoView({ block: 'center' }));
    const at = (await box.boundingBox())!;
    for (const [dx, dy] of [[-21, 0], [21, 0], [0, -21], [0, 21]] as const) {
      const before = await box.isChecked();
      await page.mouse.click(at.x + 8 + dx, at.y + 8 + dy);
      expect(await box.isChecked(), `${dx} ${dy}`).toBe(!before);
    }

    // Shift takes the range, a click on the words above takes all, Escape puts it down, and the bar goes with it.
    await page.keyboard.press('Escape');
    await expect(page.getByRole('toolbar', { name: /^Actions for .*\/7 selected$/ })).toHaveCount(0);
    await rows.nth(1).getByRole('checkbox').click();
    await rows.nth(4).getByRole('checkbox').click({ modifiers: ['Shift'] });
    await expect(page.getByRole('toolbar', { name: 'Actions for 4/7 selected' })).toBeVisible();
    await page.locator('span', { hasText: /^Select all$/ }).last().click();
    await expect(page.getByRole('toolbar', { name: 'Actions for 7/7 selected' })).toBeVisible();
    await expect(rows.nth(7).getByRole('checkbox')).toHaveCount(0);
  });
}
