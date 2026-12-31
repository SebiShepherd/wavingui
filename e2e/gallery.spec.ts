import { expect, test, type Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { inkGaps } from './ink';

/**
 * The gallery as the kit's product surface: it must render with no network,
 * under the strictest content security policy any target runtime imposes, and
 * every component in it must hold the states the rules describe.
 *
 * Carried over from Hikaru's `component-states.spec.ts` where the case is
 * generic; the cases that depended on Hikaru's own components stayed there.
 */

/** A colour that resolves to nothing paints as this, whatever the theme is. */
const NOT_PAINTED = new Set(['rgba(0, 0, 0, 0)', 'transparent', '']);

/** Open the gallery, failing on any request that leaves the page's origin. */
async function openGallery(
  page: Page,
  theme: 'light' | 'dark' = 'light',
  path = '/',
  heading = 'wavingui gallery',
) {
  const foreign: string[] = [];
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.hostname !== 'localhost' && url.protocol !== 'data:') {
      foreign.push(url.href);
      return route.abort();
    }
    return route.continue();
  });
  await page.addInitScript((t) => localStorage.setItem('wavingui.gallery.theme', t), theme);
  await page.goto(path);
  await expect(page.getByRole('heading', { name: heading })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  return foreign;
}

test.describe('the gallery', () => {
  test('renders under the runtime CSP with no violation and no foreign request', async ({ page }) => {
    const violations: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') violations.push(message.text());
    });
    await page.addInitScript(() => {
      document.addEventListener('securitypolicyviolation', (event) =>
        console.error(`CSP: ${event.violatedDirective} ${event.blockedURI}`),
      );
    });
    const foreign = await openGallery(page);
    // Open the parts that only exist under interaction, so they are covered too.
    await page.getByRole('button', { name: 'Delete limit' }).click();
    await expect(page.getByRole('alertdialog')).toBeVisible();
    await page.keyboard.press('Escape');

    expect(foreign, 'requests that left the origin').toEqual([]);
    expect(violations, 'console errors, including CSP violations').toEqual([]);
  });

  test('the theme script sets the stored theme before the first paint', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('wavingui.gallery.theme', 'dark'));
    await page.goto('/', { waitUntil: 'commit' });
    // Read at DOMContentLoaded, before React has rendered anything.
    const dark = await page.evaluate(
      () =>
        new Promise<boolean>((resolve) => {
          const read = () => resolve(document.documentElement.classList.contains('dark'));
          if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', read);
          else read();
        }),
    );
    expect(dark).toBe(true);
  });

  for (const theme of ['light', 'dark'] as const) {
    test(`a rail entry names itself on hover in the ${theme} theme`, async ({ page }) => {
      await openGallery(page, theme);
      const entry = page.getByRole('navigation', { name: 'Navigation' }).getByRole('link').first();
      const name = (await entry.getAttribute('aria-label')) ?? '';
      expect(name, 'a rail entry with no accessible name').not.toBe('');

      await entry.hover();
      const bubble = page.locator('[data-tooltip]');
      await expect(bubble).toHaveText(name, { timeout: 1000 });
      const painted = await bubble.evaluate((node) => getComputedStyle(node).backgroundColor);
      expect(NOT_PAINTED.has(painted), `the bubble paints "${painted}"`).toBe(false);
    });

    test(`keyboard focus is visible on every control in the ${theme} theme`, async ({ page }) => {
      await openGallery(page, theme);
      // The first stretch of the tab order covers the shell, the toggle, the
      // checkboxes and the icon buttons: one of each kind of focus treatment.
      for (let i = 0; i < 16; i += 1) {
        await page.keyboard.press('Tab');
        const shown = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement | null;
          if (!el || el === document.body) return { name: 'body', visible: true };
          const style = getComputedStyle(el);
          const ring = style.boxShadow !== 'none' && style.boxShadow !== '';
          const outline = style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0;
          return {
            name: el.getAttribute('aria-label') ?? el.textContent?.trim().slice(0, 30) ?? el.tagName,
            visible: ring || outline,
          };
        });
        expect(shown.visible, `no visible focus on "${shown.name}"`).toBe(true);
      }
    });
  }

  test('the swatch in a colour trigger is inset by the same amount on every side', async ({ page }) => {
    await openGallery(page);
    const control = page.getByRole('button', { name: 'Gallery brand colour' }).first();
    await control.scrollIntoViewIfNeeded();
    const outer = await control.boundingBox();
    const inner = await control.locator('span.rounded').first().boundingBox();
    expect(outer).not.toBeNull();
    expect(inner).not.toBeNull();
    const top = (inner?.y ?? 0) - (outer?.y ?? 0);
    const bottom = (outer?.y ?? 0) + (outer?.height ?? 0) - ((inner?.y ?? 0) + (inner?.height ?? 0));
    const left = (inner?.x ?? 0) - (outer?.x ?? 0);
    expect(Math.abs(top - bottom), `top ${top}, bottom ${bottom}`).toBeLessThanOrEqual(0.5);
    expect(Math.abs(top - left), `top ${top}, left ${left}`).toBeLessThanOrEqual(1);
  });

  test('a badge keeps its height however its label is trimmed', async ({ page }) => {
    await openGallery(page);
    const badge = page.locator('span.rounded-pill', { hasText: 'Success' }).first();
    await badge.scrollIntoViewIfNeeded();
    const box = await badge.boundingBox();
    expect(box?.height ?? 0, 'the badge collapsed onto its own letters').toBeGreaterThanOrEqual(22);
  });

  test('the caret half of a split button opens the rest of the vocabulary', async ({ page }) => {
    await openGallery(page);
    const caret = page.getByRole('button', { name: 'Other statuses' }).first();
    await caret.scrollIntoViewIfNeeded();
    await caret.click();
    const items = page.getByRole('menuitem');
    await expect(items.first()).toBeVisible();
    const box = await items.first().boundingBox();
    expect(box?.width ?? 0, 'the menu has no width where it opened').toBeGreaterThan(0);
  });

  test('the account menu opens above its trigger and is driven by the keyboard (wavingui#9)', async ({ page }) => {
    await openGallery(page);
    // The closed, expanded one: Grace's trigger with her name on it.
    const trigger = page.getByRole('button', { name: 'Account: grace@acme.example' }).last();
    await trigger.scrollIntoViewIfNeeded();
    await trigger.focus();
    await page.keyboard.press('Enter');
    const menu = page.getByRole('menu', { name: 'Account' }).last();
    await expect(menu.getByRole('menuitem', { name: 'Profile' })).toBeFocused();
    const [menuBox, triggerBox] = [await menu.locator('..').boundingBox(), await trigger.boundingBox()];
    expect((menuBox?.y ?? 0) + (menuBox?.height ?? 0), 'the menu is not above its trigger').toBeLessThanOrEqual(triggerBox?.y ?? 0);
    expect(Math.round(menuBox?.width ?? 0), 'the menu is not as wide as its trigger').toBe(Math.round(triggerBox?.width ?? 0));
    await page.keyboard.press('End');
    await expect(menu.getByRole('menuitem', { name: 'Sign out' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
  });

  test('a dialog leaves with a motion, then is gone (wavingui#1)', async ({ page }) => {
    await openGallery(page);
    const opener = page.getByRole('button', { name: 'Lock for a while' });
    await opener.scrollIntoViewIfNeeded();
    await opener.click();
    const dialog = page.getByRole('dialog', { name: 'Lock with a timer' });
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    // Still drawn, running its exit, the moment it is closed.
    await expect(dialog).toHaveClass(/pop-out/);
    await expect(dialog).toHaveCount(0);
    await expect(opener, 'focus did not return to what opened it').toBeFocused();
  });
});

test('a menu stays inside a phone, also on a page wider than the phone', async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 700 } });
  const page = await context.newPage();
  await openGallery(page);
  // A page wider than the screen makes `innerWidth` larger than the phone; the root element keeps the screen's size.
  await page.evaluate(() => {
    const wide = document.createElement('div');
    wide.style.width = '420px';
    wide.style.height = '1px';
    document.body.append(wide);
  });
  const caret = page.getByRole('button', { name: 'Other statuses' }).first();
  await caret.evaluate((el) => (el.parentElement!.style.marginLeft = '120px'));
  await caret.scrollIntoViewIfNeeded();
  await caret.tap();
  const panel = page.locator('body > [role=group]').first();
  await expect(panel).toBeVisible();
  expect(await page.evaluate(() => window.innerWidth)).toBeGreaterThan(320);
  await expect.poll(async () => { const b = (await panel.boundingBox())!; return b.x >= 8 && b.x + b.width <= 320 - 8; }).toBe(true);
  await context.close();
});

test('a dialog taller than a phone scrolls its body and keeps title and footer in view', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 640 });
  await openGallery(page);
  const opener = page.getByRole('button', { name: 'Show every step' });
  await opener.scrollIntoViewIfNeeded();
  await opener.click();
  const dialog = page.getByRole('dialog', { name: 'Every step of the import' });
  await dialog.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  const box = await dialog.boundingBox();
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.y + box!.height).toBeLessThanOrEqual(640);
  expect(await dialog.locator('xpath=..').boundingBox(), 'the scrim covers the window').toEqual({ x: 0, y: 0, width: 390, height: 640 });
  await expect(page.getByRole('heading', { name: 'Every step of the import' })).toBeInViewport();
  const close = dialog.getByRole('button', { name: 'Close' });
  await expect(close).toBeInViewport({ ratio: 1 });
  // The list scrolls inside the body, under the title and above the footer.
  const last = dialog.getByText('Step 36:');
  await expect(last).not.toBeInViewport();
  // An end fades while more waits beyond it, and only then (packet 0008).
  const body = last.locator('xpath=ancestor::div[contains(@class,"overflow-y-auto")]');
  await expect.poll(() => body.evaluate(fades)).toEqual([0, 32]);
  await body.evaluate((el) => (el.scrollTop = 100));
  await expect.poll(() => body.evaluate(fades)).toEqual([32, 32]);
  await body.evaluate((el) => (el.scrollTop = el.scrollHeight));
  await expect(last).toBeInViewport();
  await expect.poll(() => body.evaluate(fades)).toEqual([32, 0]);
  // Every step a control, for this test: what Tab reaches at the lower end, and Shift+Tab at the upper one, stands clear of the fade.
  const steps = dialog.getByRole('listitem');
  await steps.evaluateAll((all) => all.forEach((step) => ((step as HTMLElement).tabIndex = 0)));
  for (const [key, from, end] of [['Tab', 13, 0], ['Shift+Tab', 22, 1e6]] as const) {
    await body.evaluate((el, top) => (el.scrollTop = top), end);
    await steps.nth(from).focus();
    for (let press = 1; press <= 9; press++) {
      await page.keyboard.press(key);
      expect(await body.evaluate(clear, ':focus'), `${key}, ${press} times`).toBe(`Step ${from + 1 + (key === 'Tab' ? press : -press)}: read, checked and written back.`);
    }
  }
  await expect(close).toBeInViewport({ ratio: 1 });
  await close.click();
  await expect(dialog).toHaveCount(0);
});

test.describe('the v2 kit parts (spec 0007)', () => {
  test('a column with a width keeps its x position whatever the rows hold', async ({ page }) => {
    await openGallery(page);
    const xs: number[] = [];
    for (const name of ['Sites, short names', 'Sites, long names', 'Sites, empty']) {
      const header = page.getByRole('table', { name }).getByRole('columnheader', { name: 'Status' });
      await header.scrollIntoViewIfNeeded();
      xs.push(Math.round((await header.boundingBox())?.x ?? -1));
    }
    expect(new Set(xs).size, `Status starts at ${xs.join(', ')}`).toBe(1);
    // The pause button, the last action, stands in the same place on every row.
    const pauses = page.getByRole('table', { name: /^Sites, (short|long) names$/ }).getByRole('button', { name: /^(Pause|Resume) / });
    const rights = await pauses.evaluateAll((nodes) => nodes.map((n) => Math.round(n.getBoundingClientRect().right)));
    expect(rights.length).toBe(4);
    expect(new Set(rights).size, `pause ends at ${rights.join(', ')}`).toBe(1);
  });

  test('in a phone-wide list the status stays on the first line and the actions sit right below', async ({ page }) => {
    await openGallery(page);
    const row = page.getByRole('list', { name: 'Sites' }).nth(1).getByRole('listitem').first();
    await row.scrollIntoViewIfNeeded();
    const [rowBox, badge, pause, address] = await Promise.all([
      row.boundingBox(),
      row.locator('span.rounded-pill').first().boundingBox(),
      row.getByRole('button', { name: /^Pause / }).boundingBox(),
      row.getByText('example.com', { exact: true }).boundingBox(),
    ]);
    if (!rowBox || !badge || !pause || !address) throw new Error('row parts not found');
    expect(rowBox.width).toBeLessThan(384);
    expect(badge.y, 'the status left the first line').toBeLessThan(address.y + address.height);
    expect(pause.y, 'the actions are not on a line of their own').toBeGreaterThan(badge.y + badge.height);
    // Both end at the row's inner edge (16px padding).
    expect(Math.abs(rowBox.x + rowBox.width - 16 - (badge.x + badge.width))).toBeLessThanOrEqual(1);
    expect(Math.abs(rowBox.x + rowBox.width - 16 - (pause.x + pause.width))).toBeLessThanOrEqual(1);
  });

  test('a disabled primary button does not look like an enabled secondary one', async ({ page }) => {
    await openGallery(page);
    const disabled = page.getByRole('button', { name: 'Primary' }).nth(1);
    const secondary = page.getByRole('button', { name: 'Secondary', exact: true }).first();
    await disabled.scrollIntoViewIfNeeded();
    expect(await disabled.isDisabled()).toBe(true);
    const paint = (el: Element) => getComputedStyle(el).backgroundColor;
    const [off, on, ground] = await Promise.all([
      disabled.evaluate(paint),
      secondary.evaluate(paint),
      disabled.evaluate((el) => getComputedStyle(el.closest('section') as Element).backgroundColor),
    ]);
    expect(off, 'the disabled fill is the secondary fill').not.toBe(on);
    expect(off, 'the disabled button has no fill on its section').not.toBe(ground);
    // The ink of the text and not a grey, else it is told from a disabled one by its fill alone.
    const ink = (el: Element) => getComputedStyle(el).color;
    const heading = page.getByRole('heading', { name: 'Buttons', exact: true });
    expect(await secondary.evaluate(ink), 'the ink of an enabled button').toBe(await heading.evaluate(ink));
    const edge = await page.getByRole('button', { name: 'Secondary', exact: true }).nth(1).evaluate((el) => [getComputedStyle(el).borderTopColor, getComputedStyle(el).backgroundColor]);
    expect(edge[0], 'the frame of a disabled one disappears into its fill').toBe(edge[1]);
  });
});

test('every light button looks like `Button`, whichever part of the kit draws it (packet 0009)', async ({ page }) => {
  await openGallery(page);
  const look = (el: Element) => {
    const { color, backgroundColor, borderTopColor, borderTopWidth, fontWeight, borderRadius } = getComputedStyle(el);
    return { color, backgroundColor, borderTopColor, borderTopWidth, fontWeight, borderRadius };
  };
  const secondary = page.getByRole('button', { name: 'Secondary', exact: true });
  const [on, off] = [await secondary.nth(0).evaluate(look), await secondary.nth(1).evaluate(look)];
  const verb = page.getByRole('button', { name: 'Move or copy' });
  expect(await verb.evaluate(look), 'a verb of the bar').toEqual(on);
  expect(await page.getByRole('button', { name: 'No colour' }).evaluate(look), 'the way out of the colour picker').toEqual(on);

  // A verb that cannot be pressed takes the grey of one, and with its word gone still says its name.
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(verb, 'the bar has folded, which draws its buttons anew').toHaveText('');
  await verb.evaluate((el) => el.toggleAttribute('disabled', true));
  await verb.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  expect(await verb.evaluate(look), 'a disabled verb').toEqual(off);
  await verb.hover({ force: true });
  await expect(page.locator('[data-tooltip]')).toHaveText('Move or copy');

  // In a pane under 280px too, a glyph stands in a circle and not in an oval.
  const box = await page.getByRole('button', { name: 'Archive', exact: true }).boundingBox();
  expect(box?.width, 'a glyph in a narrow bar').toBe(box?.height);
});

/** How far each end of a scrolling box fades, the upper one first. */
const fades = (el: Element) => {
  const [above = '0', below = '0'] = getComputedStyle(el).maskImage.match(/[\d.]+(?=px)/g) ?? [];
  return [Math.round(Number(above)), Math.round(Number(below))];
};
/** The name of a part of a scrolling box, if it lies inside it and clear of both fades; else where it lies. */
const clear = (box: Element, part: string) => {
  const target = box.querySelector(part);
  if (!target) return `no ${part} in the box`;
  const [edge, at] = [box.getBoundingClientRect(), target.getBoundingClientRect()];
  const hidden = [box.scrollTop, box.scrollHeight - box.clientHeight - box.scrollTop].map((px) => Math.min(px, 32));
  const from = [at.top - edge.top, edge.bottom - at.bottom];
  const name = target.getAttribute('aria-label') ?? target.textContent;
  return from.every((px, i) => px >= hidden[i]! - 1) ? name : `${name}: ${from.join(' and ')}px from the ends, which hide ${hidden.join(' and ')}px`;
};

/** Vertical centre of an element's box, and of the first line of a text element. */
const centre = (el: Element) => {
  const box = el.getBoundingClientRect();
  return box.top + box.height / 2;
};
const firstLineCentre = (el: Element) => el.getBoundingClientRect().top + parseFloat(getComputedStyle(el).lineHeight) / 2;

test.describe('where the rail mark sits (spec 0001, v0.7.1 and v0.7.2)', () => {
  for (const theme of ['light', 'dark'] as const) {
    for (const [width, height] of [
      [390, 640],
      [1280, 720],
    ] as const) {
      const phone = width < 640;
      test(`${phone ? 'level with the page title' : 'as far from the top as from the sides'} at ${width}x${height}, ${theme}`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await openGallery(page, theme);
        const section = page.locator('section', { has: page.getByRole('heading', { name: 'Rail beside a page', exact: true }) });
        await section.scrollIntoViewIfNeeded();
        const mark = section.getByRole('img', { name: 'WavingEye' });
        const title = section.getByRole('heading', { name: 'Sites', level: 1 });
        if (phone) {
          const [markY, titleY] = [await mark.evaluate(centre), await title.evaluate(firstLineCentre)];
          expect(Math.abs(markY - titleY), `mark centre ${markY.toFixed(2)}, title centre ${titleY.toFixed(2)}`).toBeLessThanOrEqual(1);
        } else {
          const [railBox, markBox] = [await section.locator('aside').boundingBox(), await mark.boundingBox()];
          if (!railBox || !markBox) throw new Error('rail or mark not found');
          const top = markBox.y - railBox.y;
          const side = markBox.x - railBox.x;
          expect(Math.abs(top - 12), `mark ${top.toFixed(2)}px from the top`).toBeLessThanOrEqual(0.5);
          expect(Math.abs(top - side), `top ${top.toFixed(2)}, side ${side.toFixed(2)}`).toBeLessThanOrEqual(1);
        }

        // Every rail control fits in the 640px frame, the foot below the last destination.
        const rail = section.locator('aside');
        const [railBox, lastItem, foot] = await Promise.all([
          rail.boundingBox(),
          rail.getByRole('link').last().boundingBox(),
          rail.getByRole('button', { name: 'Sign out' }).boundingBox(),
        ]);
        if (!railBox || !lastItem || !foot) throw new Error('rail parts not found');
        expect(foot.y + foot.height, 'the foot runs out of the rail').toBeLessThanOrEqual(railBox.y + railBox.height);
        const toggle = await rail.getByRole('button').first().boundingBox();
        expect(toggle?.y ?? 0, 'the foot overlaps the destinations').toBeGreaterThanOrEqual(lastItem.y + lastItem.height);
      });
    }
  }

  test('centred on a global bar', async ({ page }) => {
    await openGallery(page);
    const section = page.locator('section', { has: page.getByRole('heading', { name: 'Shell', exact: true }) });
    await section.scrollIntoViewIfNeeded();
    const markY = await section.getByRole('img', { name: 'WavingEye' }).evaluate(centre);
    const barY = await section.locator('header').evaluate(centre);
    expect(Math.abs(markY - barY), `mark centre ${markY.toFixed(2)}, bar centre ${barY.toFixed(2)}`).toBeLessThanOrEqual(1);
  });
});

test('in a low window the rail scrolls its destinations, keeps the foot and shows the active one (packet 0008)', async ({ page }) => {
  await openGallery(page);
  const section = page.locator('section', { has: page.getByRole('heading', { name: 'Rail in a low window', exact: true }) });
  // The page around the rails stays where it is when the active destination is brought into view.
  expect(await page.evaluate(() => scrollY)).toBe(0);
  for (const [at, active, ends] of [
    [0, 'Home', [0, 32]],
    [1, 'Containers', [32, 32]],
    [2, 'Wiki', [32, 0]],
  ] as const) {
    const rail = section.locator('aside').nth(at);
    const nav = rail.locator('nav');
    await expect.poll(() => nav.evaluate(fades), `${active}: the fades`).toEqual(ends);
    expect(await nav.evaluate(clear, '[aria-current]'), 'the active destination stands clear of them').toBe(active);
    const foot = await rail.evaluate((aside) => aside.getBoundingClientRect().bottom - aside.querySelector('[aria-label="Sign out"]')!.getBoundingClientRect().bottom);
    expect(foot, 'the foot stays in the rail').toBeGreaterThanOrEqual(0);
  }

  // By keyboard through all seven, down and up again.
  const nav = section.locator('aside').first().locator('nav');
  await nav.getByRole('link', { name: 'Home' }).focus();
  const reached: string[] = [];
  for (const key of [...Array(6).fill('Tab'), ...Array(6).fill('Shift+Tab')]) {
    await page.keyboard.press(key);
    reached.push(await nav.evaluate(clear, ':focus'));
  }
  expect(reached).toEqual(['Access', 'Log', 'Sites', 'Containers', 'Mail', 'Wiki', 'Mail', 'Containers', 'Sites', 'Log', 'Access', 'Home']);
  await expect.poll(() => nav.evaluate(fades)).toEqual([0, 32]);
});

test('a rail with room for all its destinations fades nowhere', async ({ page }) => {
  await openGallery(page);
  const section = page.locator('section', { has: page.getByRole('heading', { name: 'Rail beside a page', exact: true }) });
  expect(await section.locator('aside nav').first().evaluate(fades)).toEqual([0, 0]);
});

test.describe('a running button (spec 0001, v0.7.2)', () => {
  test('keeps its width, its focus and its name, and takes no second click', async ({ page }) => {
    await openGallery(page);
    for (const name of ['Add site', 'Save changes', 'Pause']) {
      const [rest, running] = [page.getByRole('button', { name, exact: true }).nth(0), page.getByRole('button', { name, exact: true }).nth(1)];
      await running.scrollIntoViewIfNeeded();
      await expect(rest).not.toHaveAttribute('aria-busy');
      await expect(running).toHaveAttribute('aria-busy', 'true');
      await expect(running).toHaveAttribute('aria-disabled', 'true');
      // Not `disabled`, which would take it out of the tab order (Playwright's isDisabled also counts aria-disabled).
      expect(await running.evaluate((el) => (el as HTMLButtonElement).disabled), `${name} is disabled`).toBe(false);
      await running.focus();
      await expect(running).toBeFocused();
      const [a, b] = [await rest.boundingBox(), await running.boundingBox()];
      expect(Math.abs((a?.width ?? 0) - (b?.width ?? -1)), `${name}: ${a?.width} at rest, ${b?.width} running`).toBeLessThanOrEqual(0.5);
    }
    const section = (name: string) => page.locator('section', { has: page.getByRole('heading', { name, exact: true }) });
    const icon = section('Icon buttons').getByRole('button', { name: 'Pause example.com', exact: true });
    await expect(icon).toHaveAttribute('aria-busy', 'true');
    await expect(icon.locator('svg.spin')).toHaveCount(1);

    // The live one: pressed, it runs for two seconds with the focus on it, and a second press changes nothing.
    const buttons = section('Buttons');
    const live = buttons.getByRole('button', { name: 'Pause example.com', exact: true });
    await live.scrollIntoViewIfNeeded();
    const before = await live.boundingBox();
    await live.click();
    await expect(live).toHaveAttribute('aria-busy', 'true');
    await expect(live).toBeFocused();
    await expect(page.getByRole('status').filter({ hasText: 'Pausing example.com' })).toHaveCount(1);
    const during = await live.boundingBox();
    expect(during?.width, 'the button changed width when it started running').toBe(before?.width);
    // force: Playwright waits for an aria-disabled button to be enabled, which is exactly the wait under test.
    await live.click({ force: true });
    await expect(buttons.getByRole('button', { name: 'Resume example.com' })).toBeVisible({ timeout: 4000 });
    // One run, not two: a second toggle would have brought Pause back.
    await page.waitForTimeout(2500);
    await expect(buttons.getByRole('button', { name: 'Resume example.com' })).not.toHaveAttribute('aria-busy');
    await expect(buttons.getByRole('button', { name: 'Pause example.com', exact: true })).toHaveCount(0);
  });

  for (const motion of ['no-preference', 'reduce'] as const) {
    test(`the spinner turns, slower under reduced motion (${motion})`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: motion });
      await openGallery(page);
      const spinner = page
        .locator('section', { has: page.getByRole('heading', { name: 'Icon buttons', exact: true }) })
        .getByRole('button', { name: 'Pause example.com', exact: true })
        .locator('svg.spin');
      const style = await spinner.evaluate((el) => {
        const s = getComputedStyle(el);
        return { name: s.animationName, duration: s.animationDuration, count: s.animationIterationCount };
      });
      expect(style).toEqual({ name: 'wui-spin', duration: motion === 'reduce' ? '6s' : '1s', count: 'infinite' });
    });
  }
});

test('inline code in a prose table stays whole, on one line', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await openGallery(page);
  const code = page.locator('.prose td code', { hasText: '/opt/store/copies/day-backup.sh' });
  await code.scrollIntoViewIfNeeded();
  const lines = await code.evaluate((el) => el.getClientRects().length);
  expect(lines, 'the path broke over lines').toBe(1);
});

test.describe('text sits in the middle of its control', () => {
  test.use({ deviceScaleFactor: 4 });

  test('the label in a primary button is centred on its letters', async ({ page }) => {
    await openGallery(page);
    const control = page.getByRole('button', { name: 'Primary' }).first();
    await control.scrollIntoViewIfNeeded();
    const label = control.locator('.optical-center').first();
    await expect(label).toHaveCount(1);
    const [box, labelBox] = [await control.boundingBox(), await label.boundingBox()];
    const above = (labelBox?.y ?? 0) - (box?.y ?? 0);
    const below = (box?.y ?? 0) + (box?.height ?? 0) - ((labelBox?.y ?? 0) + (labelBox?.height ?? 0));
    expect(Math.abs(above - below), `${above.toFixed(2)} above, ${below.toFixed(2)} below`).toBeLessThanOrEqual(0.5);
  });

  test('the glyph in a key cap is centred on its ink', async ({ page }) => {
    await openGallery(page);
    const cap = page.locator('kbd').first();
    await cap.scrollIntoViewIfNeeded();
    const gaps = await inkGaps(await cap.screenshot(), { scale: 4, inset: 1 });
    expect(gaps, 'the cap has ink').not.toBeNull();
    expect(Math.abs(gaps?.off ?? 0)).toBeLessThanOrEqual(0.5);
  });
});

/** Screenshots for the reviewing agent, at the widths the UX pass judges. */
test.describe('ux shots @visual', () => {
  for (const width of [1440, 1024, 820] as const) {
    test(`gallery at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await openGallery(page);
      mkdirSync('test-results/ux', { recursive: true });
      await page.screenshot({ path: `test-results/ux/gallery-${width}.png`, fullPage: true });
    });
  }
});

for (const width of [320, 390, 1280]) {
  test(`every part of a docked bar stands inside it at ${width}px (#56)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await openGallery(page);
    const bar = page.getByRole('group', { name: 'Save Admin' }).filter({ hasText: '2 added, 1 removed' });
    const { box, parts, lines } = await bar.evaluate((el) => {
      const x = (e: Element) => ({ left: e.getBoundingClientRect().left, right: e.getBoundingClientRect().right });
      const range = document.createRange();
      range.selectNodeContents(el.lastElementChild!);
      return {
        box: x(el),
        parts: [...el.children].map((child) => ({ text: child.textContent, ...x(child) })),
        lines: new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size,
      };
    });
    for (const { text, left, right } of parts) {
      expect(left, text ?? '').toBeGreaterThanOrEqual(box.left);
      expect(right, text ?? '').toBeLessThanOrEqual(box.right);
    }
    expect(lines, 'the count').toBe(1);
  });
}

/** Click the gallery's trigger and return the provider's toast, not the gallery's samples. */
async function raiseToast(page: Page) {
  const trigger = page.getByRole('button', { name: 'Show one with Undo' });
  await trigger.scrollIntoViewIfNeeded();
  await trigger.click();
  // The provider's toast is drawn after the gallery, so it is the last one with this text.
  const toast = page.getByRole('status').filter({ hasText: '3 tickets moved to trash' }).last();
  await expect(toast).toHaveAttribute('aria-live', 'polite');
  // Measure where it rests, not mid pop-in: the entrance scales from 0.97.
  await toast.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  const box = await toast.boundingBox();
  if (!box) throw new Error('no toast');
  return box;
}

test.describe('where a toast sits and how long it stays (spec 0001, v0.7.4)', () => {
  for (const [width, height] of [
    [1280, 720],
    [1024, 720],
  ] as const) {
    test(`at ${width}x${height}: bottom centre of the content area, above a floating bar`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await openGallery(page);
      const box = await raiseToast(page);
      const rail = 56;
      const label = `toast at x ${box.x} to ${box.x + box.width}, y ${box.y} to ${box.y + box.height}`;
      expect(Math.abs(box.x + box.width / 2 - (rail + width) / 2), label).toBeLessThanOrEqual(1);
      // 80px up: a viewport floating bar (50px, 12px off the bottom) starts at height - 62.
      expect(box.y + box.height, label).toBeLessThanOrEqual(height - 80 + 1);
      expect(box.y + box.height, label).toBeGreaterThan(height / 2);
    });
  }

  test('at 390x640: bottom, full width less the page padding, above the floating bar', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 640 });
    await openGallery(page);
    const box = await raiseToast(page);
    const label = `toast at x ${box.x} to ${box.x + box.width}, y ${box.y} to ${box.y + box.height}`;
    expect(box.x, label).toBeCloseTo(16, 0);
    expect(box.width, label).toBeCloseTo(390 - 2 * 16, 0);
    // A viewport floating bar is the gallery's bar surface 12px off the bottom (`pb-3`).
    const bar = await page.getByRole('group', { name: 'Save Admin' }).first().boundingBox();
    if (!bar) throw new Error('no floating bar');
    const barTop = 640 - 12 - bar.height;
    expect(box.y + box.height, `${label}; floating bar from y ${barTop}`).toBeLessThanOrEqual(barTop);
    expect(box.y + box.height, `${label}; the bottom half`).toBeGreaterThan(640 / 2);
  });

  // wavingui#40: in WavingPanel at 390 the full width toast lay over the rail's
  // two bottom icons. Beside an AppFrame's rail it takes the content area's
  // width on a phone too; at 1280 and 1024 nothing moves.
  test('at 390x640 beside a rail: the content area less its padding, clear of the rail', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 640 });
    await openGallery(page, 'light', '/?frame', 'Sites');
    const box = await raiseToast(page);
    const rail = await page.locator('[data-app-rail] aside').boundingBox();
    if (!rail) throw new Error('no rail');
    const label = `toast at x ${box.x} to ${box.x + box.width}, y ${box.y} to ${box.y + box.height}; rail to x ${rail.x + rail.width}`;
    expect(box.x, label).toBeCloseTo(rail.x + rail.width + 16, 0);
    expect(box.x + box.width, label).toBeCloseTo(390 - 16, 0);
    expect(box.y + box.height, label).toBeLessThanOrEqual(640 - 80 + 1);
    for (const name of ['Switch to the dark theme', 'Sign out']) {
      const icon = await page.locator('[data-app-rail] aside').getByRole('button', { name }).boundingBox();
      if (!icon) throw new Error(`no ${name}`);
      const apart =
        icon.x + icon.width <= box.x ||
        box.x + box.width <= icon.x ||
        icon.y + icon.height <= box.y ||
        box.y + box.height <= icon.y;
      expect(apart, `${label}; ${name} at x ${icon.x} to ${icon.x + icon.width}, y ${icon.y} to ${icon.y + icon.height}`).toBe(true);
    }
    mkdirSync('test-results/ux', { recursive: true });
    await page.screenshot({ path: 'test-results/ux/frame-toast-390.png' });
  });

  for (const width of [1280, 1024] as const) {
    test(`at ${width}x720 beside a rail: unchanged, bottom centre of the content area`, async ({ page }) => {
      await page.setViewportSize({ width, height: 720 });
      await openGallery(page, 'light', '/?frame', 'Sites');
      const box = await raiseToast(page);
      const label = `toast at x ${box.x} to ${box.x + box.width}, y ${box.y} to ${box.y + box.height}`;
      expect(Math.abs(box.x + box.width / 2 - (56 + width) / 2), label).toBeLessThanOrEqual(1);
      expect(box.y + box.height, label).toBeLessThanOrEqual(720 - 80 + 1);
      expect(box.y + box.height, label).toBeGreaterThan(720 / 2);
    });
  }

  test('an undo stays, nothing to lose counts down and leaves, an error stays', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await openGallery(page);
    await raiseToast(page);
    await page.waitForTimeout(7_000);
    // The undo is the only way back, so it is not timed (WCAG 2.2.1).
    await expect(page.getByRole('status').filter({ hasText: '3 tickets moved to trash' }).last()).toBeVisible();

    // The gallery's own samples carry the same words; the provider's comes last.
    await page.getByRole('button', { name: 'Show one without' }).click();
    const plain = page.getByRole('status').filter({ hasText: 'Export started' });
    await expect(plain).toHaveCount(2);
    await expect(plain.last().getByTestId('toast-countdown')).toHaveCount(1);
    await expect(plain).toHaveCount(1, { timeout: 9_000 });

    await page.getByRole('button', { name: 'Show an error' }).click();
    const alerts = page.getByRole('alert').filter({ hasText: 'The mailbox could not be reached' });
    await page.waitForTimeout(7_000);
    await expect(alerts).toHaveCount(2);
  });
});

// The sponsor's decision of 2026-12-20 (spec 0001, "Changed in v0.8.2"): on his
// Fairphone `workshops.sunny.example disabled.` ran under Undo. Beside the rail
// at 390 the toast is 302px wide (289 at 115%, the rail and padding being rem); at the root font scaled to 115% as well, the
// message stays left of Undo, a host breaks only before its domain, and words
// break only at spaces or after `.`, `-` or `/`.
test.describe('a long message beside Undo (spec 0001, v0.8.2)', () => {
  const messages = [
    ['Show a long address', 'workshops.sunny.example disabled.', 'sunny.example'],
    ['Show a longer address', 'greenhouses-calendar.sunny.example disabled.', 'sunny.example'],
    ['Show a long sentence', 'Die Einstellungen wurden für alle überwachten Webseiten des Servers übernommen.', null],
  ] as const;
  for (const scale of ['100%', '115%'] as const) {
    for (const [trigger, message, domain] of messages) {
      test(`at 390 beside a rail, root font ${scale}: ${message}`, async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 640 });
        await openGallery(page, 'light', '/?frame', 'Sites');
        await page.evaluate((s) => (document.documentElement.style.fontSize = s), scale);
        await page.getByRole('button', { name: trigger }).click();
        const toast = page.getByRole('status').filter({ hasText: message }).last();
        await toast.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
        const m = await toast.evaluate((el) => {
          const text = el.querySelector('span.min-w-0') as HTMLElement;
          const undo = [...el.querySelectorAll('button')].find((b) => b.textContent?.includes('Undo')) as HTMLElement;
          const chars: { ch: string; top: number; right: number }[] = [];
          const walker = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
          for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            for (let i = 0; i < (node.textContent ?? '').length; i++) {
              const range = document.createRange();
              range.setStart(node, i);
              range.setEnd(node, i + 1);
              const rect = range.getClientRects()[0];
              // A space hanging at a line's end has no box; it belongs to the line it ends.
              const last = chars[chars.length - 1];
              chars.push({ ch: node.textContent![i]!, top: rect ? Math.round(rect.top) : (last?.top ?? 0), right: rect?.right ?? 0 });
            }
          }
          return {
            toastWidth: el.getBoundingClientRect().width,
            textRight: text.getBoundingClientRect().right,
            undoLeft: undo.getBoundingClientRect().left,
            chars,
          };
        });
        const inkRight = Math.max(...m.chars.filter((c) => c.ch.trim()).map((c) => c.right));
        const lines: string[] = [];
        m.chars.forEach((c, i) => {
          if (i === 0 || Math.abs(c.top - m.chars[i - 1]!.top) > 2) lines.push('');
          lines[lines.length - 1] += c.ch;
        });
        const label = `toast ${m.toastWidth}px, text to ${m.textRight}, ink to ${inkRight}, Undo from ${m.undoLeft}; lines ${JSON.stringify(lines)}`;
        console.log(`${scale} ${label}`);
        // 390 less the rail (3.5rem) and the page padding (2 x 1rem), which scale with the root font.
        expect(m.toastWidth, label).toBeCloseTo(390 - 5.5 * 16 * (scale === '115%' ? 1.15 : 1), 0);
        expect(m.textRight, label).toBeLessThanOrEqual(m.undoLeft);
        expect(inkRight, label).toBeLessThanOrEqual(m.undoLeft);
        // Every line but the last ends at a space or after `.`, `-` or `/`.
        for (const line of lines.slice(0, -1)) expect(/[\s./-]$/.test(line), label).toBe(true);
        // The domain stands on one line: no line ends inside `com`.
        if (domain) expect(lines.some((line) => line.includes(domain)), label).toBe(true);
        mkdirSync('test-results/toast-wrap', { recursive: true });
        await page.screenshot({ path: `test-results/toast-wrap/${trigger.replaceAll(' ', '-')}-${scale.replace('%', '')}.png` });
      });
    }
  }
});

// The sponsor's decision of 2026-12-20 (spec 0001, "Changed in v0.9.1"): the
// toast is back on the page's own surface for readability. Its text and its
// Undo or action meet WCAG AA for text (4.5:1) on that surface, at rest and
// under the pointer, and the close icon and the error edge meet 3:1 for
// non-text (WCAG 1.4.11), in both themes.
test.describe('a toast on the page surface reads (spec 0001, v0.9.1)', () => {
  for (const theme of ['light', 'dark'] as const) {
    test(`text and accent contrast on the toast, ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 720 });
      await openGallery(page, theme);
      const undoSample = page.getByRole('status').filter({ hasText: '3 tickets moved to trash' }).first();
      await undoSample.scrollIntoViewIfNeeded();
      const undo = undoSample.getByRole('button', { name: 'Undo' });
      const pairs: { name: string; fg: string; bg: string; min: number }[] = [];
      const read = (sel: ReturnType<typeof page.locator>, prop: 'color' | 'backgroundColor' | 'borderLeftColor') =>
        sel.evaluate((el, p) => getComputedStyle(el)[p], prop);
      const surface = await read(undoSample, 'backgroundColor');
      pairs.push({ name: 'message', fg: await read(undoSample.locator('span.min-w-0'), 'color'), bg: surface, min: 4.5 });
      pairs.push({ name: 'Undo', fg: await read(undo, 'color'), bg: surface, min: 4.5 });
      const action = page.getByRole('status').filter({ hasText: 'Merged into HD-2026-0297' }).first().getByRole('button', { name: 'Open it' });
      pairs.push({ name: 'action', fg: await read(action, 'color'), bg: surface, min: 4.5 });
      pairs.push({ name: 'close icon', fg: await read(undoSample.getByRole('button', { name: 'Dismiss' }), 'color'), bg: surface, min: 3 });
      const error = page.getByRole('alert').filter({ hasText: 'The mailbox could not be reached' }).first();
      pairs.push({ name: 'error message', fg: await read(error.locator('span.min-w-0'), 'color'), bg: await read(error, 'backgroundColor'), min: 4.5 });
      pairs.push({ name: 'error edge on the page', fg: await read(error, 'borderLeftColor'), bg: await page.evaluate(() => getComputedStyle(document.body).backgroundColor), min: 3 });
      pairs.push({ name: 'error edge on the toast', fg: await read(error, 'borderLeftColor'), bg: await read(error, 'backgroundColor'), min: 3 });
      await undo.hover();
      await page.waitForTimeout(400);
      pairs.push({ name: 'Undo under the pointer', fg: await read(undo, 'color'), bg: await read(undo, 'backgroundColor'), min: 4.5 });
      for (const { name, fg, bg, min } of pairs) {
        const ratio = contrast(fg, bg);
        console.log(`${theme} ${name}: ${fg} on ${bg} = ${ratio.toFixed(2)}:1`);
        expect(ratio, `${theme} ${name}: ${fg} on ${bg}`).toBeGreaterThanOrEqual(min);
      }
      expect(surface, 'the toast sits on the overlay surface, not the inverse').not.toBe(pairs[0]!.fg);
      mkdirSync('test-results/kit091', { recursive: true });
      await undoSample.screenshot({ path: `test-results/kit091/toast-sample-${theme}.png` });
    });
  }
});

/** WCAG 2.x contrast of two computed `rgb()` colours, both opaque. */
function contrast(a: string, b: string): number {
  const lum = (c: string) => {
    const [r, g, bl] = (c.match(/[\d.]+/g) ?? []).slice(0, 3).map((v) => {
      const s = Number(v) / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

// Spec 0001, v0.9.2: status tiles with cause lines. Each line wraps whole on a
// phone, at most two show and a third counts the rest in the state colour, the
// meta line sits at the bottom so a grid row lines it up, and the tile stays one
// link with nothing else to focus.
test.describe('status tiles with cause lines (spec 0001, v0.9.2)', () => {
  for (const theme of ['light', 'dark'] as const) {
    for (const width of [390, 1280]) {
      test(`two lines, then a count; meta at the bottom; one link, ${width}, ${theme}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await openGallery(page, theme);
        const grid = page.getByTestId('status-tiles');
        await grid.scrollIntoViewIfNeeded();
        const tiles = grid.locator(':scope > div');
        await expect(tiles).toHaveCount(3);
        const four = tiles.nth(2);
        await expect(four.getByText('and 2 more')).toBeVisible();
        await expect(four.getByText('kutt-redis: started without compose')).toHaveCount(0);
        await expect(four.getByRole('link')).toHaveCount(1);
        await expect(four.locator('button, input, [tabindex]')).toHaveCount(0);
        const lines = four.locator('p.text-sm > span');
        await expect(lines).toHaveCount(3);
        const colours = await lines.evaluateAll((els) => els.map((e) => getComputedStyle(e).color));
        expect(new Set(colours).size, 'the count line takes the lines colour').toBe(1);
        const cardBg = await four.evaluate((el) => getComputedStyle(el).backgroundColor);
        expect(contrast(colours[0]!, cardBg), `${theme} danger line on the card`).toBeGreaterThanOrEqual(4.5);
        // No clamp: a line keeps every word, however many rows it wraps to.
        for (const line of await lines.all()) {
          const cut = await line.evaluate((el) => el.scrollHeight > el.clientHeight + 1 || getComputedStyle(el.parentElement!).webkitLineClamp !== 'none');
          expect(cut, 'a cause line is never cut').toBe(false);
        }
        if (width === 390) {
          const rows = await lines.nth(1).evaluate((el) => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)));
          expect(rows, 'the long line wraps on a phone').toBeGreaterThan(1);
        } else {
          const boxes = await tiles.evaluateAll((els) => els.map((e) => e.getBoundingClientRect()));
          const metas = await tiles.evaluateAll((els) => els.map((e) => e.querySelector('p.text-xs')!.getBoundingClientRect().bottom));
          expect(new Set(boxes.map((b) => Math.round(b.height))).size, 'equal height in a row').toBe(1);
          expect(Math.max(...metas) - Math.min(...metas), 'meta lines share a bottom').toBeLessThanOrEqual(1);
        }
        mkdirSync('test-results/kit092', { recursive: true });
        await grid.screenshot({ path: `test-results/kit092/status-tiles-${width}-${theme}.png` });
      });
    }
  }
});

// v0.9.3: a status tile without href keeps the look and offers nothing to press.
test('status tile without href: no link, nothing focusable, same card', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openGallery(page, 'light');
  const plain = page.getByTestId('status-tiles-plain').locator(':scope > div');
  await expect(plain).toHaveCount(1);
  await expect(plain.getByRole('link')).toHaveCount(0);
  await expect(plain.locator('a, button, input, [tabindex]')).toHaveCount(0);
  const linked = page.getByTestId('status-tiles').locator(':scope > div').first();
  const look = (el: Element) => [getComputedStyle(el).backgroundColor, getComputedStyle(el).borderRadius, getComputedStyle(el).padding].join('|');
  expect(await plain.evaluate(look)).toBe(await linked.evaluate(look));
});
