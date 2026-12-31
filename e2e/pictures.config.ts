import { defineConfig } from '@playwright/test';

/** Compares two directories of pictures; `compare-pictures.mjs` draws them and starts this. Opens no page. */
export default defineConfig({
  testDir: '.',
  testMatch: 'pictures.compare.ts',
  outputDir: '../pictures-differ',
  // Nothing of a view that is as it was.
  preserveOutput: 'failures-only',
  snapshotPathTemplate: `${process.env['PICTURES_BEFORE']}/{arg}{ext}`,
  // A view without a before is new: written nowhere, compared with nothing.
  updateSnapshots: 'none',
  fullyParallel: true,
  reporter: 'dot',
});
