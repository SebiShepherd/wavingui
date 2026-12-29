// Draws the pictures beside this file: node docs/design/mockups/notice-action/draw.mjs
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

const here = import.meta.dirname;
const server = await createServer({ configFile: `${here}/vite.config.ts` });
await server.listen();
const browser = await chromium.launch();
const shots = [
  ['overview', 390, 3, 'view=overview'],
  ...['a', 'b', 'c', 'd'].map((alt) => [`${alt}-beside-today`, 1160, 2, `view=beside&alt=${alt}`]),
  ['narrow-phone', 1600, 2, 'view=phones'],
  ['on-a-page', 1160, 2, 'view=page'],
  ['own-accent', 1160, 2, 'view=accent'],
];
for (const [name, width, deviceScaleFactor, query] of shots) {
  const page = await browser.newPage({ viewport: { width, height: 700 }, deviceScaleFactor, reducedMotion: 'reduce' });
  await page.goto(`${server.resolvedUrls.local[0]}?${query}`);
  for (const frame of page.frames()) {
    if (query === 'view=phones' && frame === page.mainFrame()) continue;
    await frame.locator('[data-notice]').first().waitFor();
    await frame.evaluate(() => document.fonts.ready);
  }
  await page.locator('#mockup').screenshot({ path: `${here}/${name}.png` });
  await page.close();
}
await browser.close();
await server.close();
