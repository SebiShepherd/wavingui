import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, sep } from 'node:path';
import { expect, test } from '@playwright/test';
import { meantViews } from './meant';

const before = process.env['PICTURES_BEFORE']!;
const after = process.env['PICTURES_AFTER']!;
const meant = meantViews({ cwd: join(import.meta.dirname, '..'), branch: process.env['PICTURES_BRANCH']!, base: process.env['PICTURES_BASE']! });

/**
 * Both hold. The first lets a glyph through that an icon update redraws by a hair, and
 * sees one that is missing; the second sees a faint change of colour. Two drawings of
 * the same code do not differ at all. Measured in docs/research/picture-tolerance.md.
 */
const TOLERANCES = [
  { threshold: 0.1, maxDiffPixels: 9 },
  { threshold: 0.02, maxDiffPixels: 45 },
];

for (const view of readdirSync(before, { recursive: true, encoding: 'utf8' }).filter((name) => name.endsWith('.png')))
  test(view, ({}, info) => {
    test.skip(meant.views.has(view.split(sep).join('/')), 'changed on purpose, and shown in the description');
    const picture = join(after, view);
    // Playwright leaves the actual picture and the difference, not what it expected.
    const expected = info.outputPath(view.replace(/\.png$/, '-expected.png'));
    expect(existsSync(picture), 'the view is still drawn').toBe(true);
    mkdirSync(dirname(expected), { recursive: true });
    copyFileSync(join(before, view), expected);
    for (const tolerance of TOLERANCES) expect(readFileSync(picture)).toMatchSnapshot(view.split(sep), tolerance);
  });
