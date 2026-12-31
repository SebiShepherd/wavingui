/**
 * Photographs every component of the gallery in every state, narrow and wide,
 * light and dark, into the directory `KAGAMI_EXAMPLES` names, and writes down
 * which lines of the source ran while they were drawn. `visual.examples` in
 * kagami.config.mjs calls it for the state before a change and the state after.
 *
 *   KAGAMI_EXAMPLES=/some/directory npm run examples
 *
 * At rest the parts are the sections `states.json` names. What only exists after
 * a click stands in `OPENED`; a new menu or dialog gets a line there.
 */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { createInstrumenter } from 'istanbul-lib-instrument';
import { build, preview } from 'vite';
import states from './states.json' with { type: 'json' };

const press = (name, nth = 0) => (page) => page.getByRole('button', { name }).nth(nth).click();

/** Presses both kinds of copy button, with a clipboard that takes the value or refuses it. What they answer stands for two seconds; here it stays. */
const copy = (works) => async (page) => {
  await page.evaluate((ok) => {
    globalThis.setTimeout = () => 0;
    navigator.clipboard.writeText = () => (ok ? Promise.resolve() : Promise.reject(new Error('refused')));
  }, works);
  await press('Copy value')(page);
  await press('Copy key', 1)(page);
};

/** Focus opens a tooltip. The browser's own outline on the sample's button is left out: its round edge came out one pixel different now and then. */
const focusUnseen = (name) => async (page) => {
  const button = page.getByRole('button', { name });
  await button.evaluate((element) => (element.style.outline = 'none'));
  await button.focus();
};

/** Halfway through a long dialog, where its body fades at both ends. */
const longScrolled = async (page) => {
  await press('Show every step')(page);
  await page.getByRole('dialog').locator('.overflow-y-auto').evaluate((body) => (body.scrollTop = (body.scrollHeight - body.clientHeight) / 2));
};

/** Section, and what is done in it before the picture of the whole window. */
const OPENED = {
  // The kit's own ring, as the keyboard brings it. Not in "Buttons": the running ones there turn.
  'button-focused': ['Page header', (page) => page.getByRole('button', { name: 'New limit' }).focus()],
  'confirm-dialog-open': ['Confirm dialog', press('Delete limit')],
  'copy-buttons-copied': ['Copy buttons', copy(true)],
  'copy-buttons-refused': ['Copy buttons', copy(false)],
  'dialog-open': ['Dialog', press('Lock for a while')],
  'dialog-open-long': ['Dialog', press('Show every step')],
  'dialog-open-long-scrolled': ['Dialog', longScrolled],
  'dialog-open-typing': ['Dialog', press('Type to confirm')],
  'split-button-open': ['Split button', press('Other statuses')],
  'tooltip-open': ['Tooltip', focusUnseen('Opens top')],
  'toast-shown': ['Toast', press('Show one with Undo')],
  'toast-error-shown': ['Toast', press('Show an error')],
};

const SIZES = { wide: { width: 1280, height: 720 }, narrow: { width: 390, height: 844 } };
const VIEWS = Object.keys(SIZES).flatMap((size) => ['light', 'dark'].map((theme) => [size, theme]));

const root = resolve(import.meta.dirname, '..');
const out = process.env['KAGAMI_EXAMPLES'];
if (!out) throw new Error('KAGAMI_EXAMPLES names no directory');

/** Counts the lines of the source, before anything else has touched them. */
const instrumenter = createInstrumenter({
  esModules: true,
  produceSourceMap: true,
  coverageGlobalScope: 'globalThis',
  // The gallery's content security policy forbids code made from text.
  coverageGlobalScopeFunc: false,
  parserPlugins: ['jsx', 'typescript'],
});
const counting = {
  name: 'count-what-ran',
  enforce: 'pre',
  transform(code, id) {
    const file = id.split('?')[0];
    if (!/^(src|gallery)\/.*\.tsx?$/.test(relative(root, file))) return null;
    return { code: instrumenter.instrumentSync(code, file), map: instrumenter.lastSourceMap() };
  },
};

const site = mkdtempSync(join(tmpdir(), 'gallery-'));
const shared = { root: join(root, 'gallery'), logLevel: 'error', build: { outDir: site, emptyOutDir: true } };
await build({ ...shared, plugins: [counting] });
const server = await preview({ ...shared, preview: { port: 0, strictPort: false } });
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch(
  process.env['CHROMIUM_PATH'] ? { executablePath: process.env['CHROMIUM_PATH'] } : {},
);

/** An open menu hangs at the end of the page, not in its section: notes which one it lies in. */
const noteMenus = (page) =>
  page.evaluate(() => {
    const sections = [...document.querySelectorAll('#gallery > div > section')];
    for (const menu of document.querySelectorAll('body > [role=group]')) {
      const { left, top, width, height } = menu.getBoundingClientRect();
      const [x, y] = [left + width / 2, top + height / 2];
      menu.dataset.section = sections.findIndex((section) => {
        const box = section.getBoundingClientRect();
        return box.left <= x && x <= box.right && box.top <= y && y <= box.bottom;
      });
    }
  });

/**
 * Shows this element alone, so that a part that grew does not move the next.
 * What was hidden before comes back first.
 */
async function alone(page, part) {
  await part.evaluate((element) => {
    for (const hidden of document.querySelectorAll('[data-hidden]')) {
      hidden.style.display = '';
      delete hidden.dataset.hidden;
    }
    const hide = (other) => {
      other.style.display = 'none';
      other.dataset.hidden = '';
    };
    for (let at = element; at.id !== 'gallery'; at = at.parentElement)
      for (const other of at.parentElement.children) if (other !== at) hide(other);
    const section = element.closest('#gallery > div > section');
    const own = [...section.parentElement.children].filter((each) => each.tagName === 'SECTION').indexOf(section);
    for (const menu of document.querySelectorAll('body > [role=group]'))
      // Out of sight, not out of the layout: a menu keeps the width it measures.
      menu.style.visibility = Number(menu.dataset.section) === own ? 'visible' : 'hidden';
  });
  // As tall as the part, and a menu follows its trigger only when the window moves.
  const { y, height } = await part.boundingBox();
  const { width, height: now } = page.viewportSize();
  const tall = Math.max(844, Math.ceil(y + height) + 40);
  if (tall !== now) await page.setViewportSize({ width, height: tall });
  await page.evaluate(async () => {
    for (let i = 0; i < 2; i += 1) {
      dispatchEvent(new Event('resize'));
      await new Promise(requestAnimationFrame);
    }
  });
}

const titled = (page, title) =>
  page.locator('#gallery > div > section').filter({
    has: page.locator('> div:first-child > h2', { hasText: new RegExp(`^${title}$`) }),
  });

/** Two pictures in a row that are the same, or the fifth: something may still settle. */
async function photograph(what, name, view) {
  let picture;
  for (let i = 0, last; i < 5; i += 1, last = picture) {
    picture = await what.screenshot({ animations: 'disabled', caret: 'hide' });
    if (last?.equals(picture)) break;
  }
  mkdirSync(join(out, name), { recursive: true });
  writeFileSync(join(out, name, `${view}.png`), picture);
}

let pages = 0;
/** Opens the gallery, does `work` on it, and keeps what ran. */
async function visit(context, path, work) {
  const page = await context.newPage();
  await page.clock.setFixedTime(new Date('2026-01-01T12:00:00Z'));
  await page.goto(new URL(path, url).href);
  await page.locator('#gallery h1').first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  await noteMenus(page);
  await work(page);
  const dir = join(out, 'ran', String((pages += 1)));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'coverage.json'), await page.evaluate(() => JSON.stringify(globalThis.__coverage__)));
  await page.close();
}

async function draw([size, theme]) {
  const phone = size === 'narrow';
  const context = await browser.newContext({
    viewport: SIZES[size],
    // A phone has no hover, and some states show only there.
    hasTouch: phone,
    isMobile: phone,
    colorScheme: theme,
    reducedMotion: 'reduce',
    timezoneId: 'UTC',
    locale: 'en-GB',
  });
  await context.addInitScript((chosen) => localStorage.setItem('wavingui.gallery.theme', chosen), theme);
  const view = `${size}-${theme}`;
  await visit(context, '/', async (page) => {
    for (const [name, at] of Object.entries(states)) {
      const [title, block] = [at].flat();
      const section = titled(page, title);
      const part = block === undefined ? section : section.locator('> *').nth(block);
      await alone(page, part);
      await photograph(part, name, view);
    }
  });
  for (const [name, [title, step]] of Object.entries(OPENED))
    await visit(context, '/', async (page) => {
      await alone(page, titled(page, title));
      await page.setViewportSize(SIZES[size]);
      await step(page);
      await photograph(page, name, view);
    });
  await visit(context, '/?frame', (page) => photograph(page, 'frame', view));
  await context.close();
}

try {
  await Promise.all(VIEWS.map(draw));
} finally {
  await browser.close();
  await server.close();
  rmSync(site, { recursive: true, force: true });
}
