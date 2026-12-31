/**
 * Draws every example of the gallery on main and on this branch, on one machine
 * with one browser, and is red when a view differs that the branch does not
 * show as changed on purpose (`meant.ts`).
 *
 *   npm run pictures
 *
 * What differs lies in `pictures-differ/`: expected (main), actual (the branch)
 * and diff. On main itself it compares with the commit before.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
const run = (cwd, env, command, ...args) => execFileSync(command, args, { cwd, stdio: 'inherit', env: { ...process.env, ...env } });

const forked = git('merge-base', 'origin/main', 'HEAD');
const base = forked === git('rev-parse', 'HEAD') ? git('rev-parse', 'HEAD^1') : forked;
const branch = process.env['GITHUB_REF_NAME'] ?? git('branch', '--show-current');

const work = mkdtempSync(join(tmpdir(), 'pictures-'));
const main = join(work, 'main');
const [before, after] = [join(work, 'before'), join(work, 'after')];
let failed = true;
try {
  git('worktree', 'add', '--detach', main, base);
  run(main, {}, 'npm', 'ci', '--ignore-scripts', '--no-audit', '--no-fund');
  // An update of Playwright brings another browser. Both sides are drawn with
  // main's, or the pictures would show the browser and not the change.
  // Asked in a process each: Playwright refuses to be loaded twice in one.
  const browserOf = (at) => execFileSync('node', ['-p', "require('@playwright/test').chromium.executablePath()"], { cwd: at, encoding: 'utf8' }).trim();
  if (!existsSync(browserOf(main))) run(main, {}, 'npx', 'playwright', 'install', 'chromium');
  const browser = browserOf(main) === browserOf(root) ? {} : { CHROMIUM_PATH: browserOf(main) };
  run(main, { ...browser, KAGAMI_EXAMPLES: before }, 'node', 'e2e/draw-examples.mjs');
  run(root, { ...browser, KAGAMI_EXAMPLES: after }, 'node', 'e2e/draw-examples.mjs');
  const { status } = spawnSync('npx', ['playwright', 'test', '-c', 'e2e/pictures.config.ts'], {
    cwd: root,
    stdio: 'inherit',
    env: { ...process.env, PICTURES_BEFORE: before, PICTURES_AFTER: after, PICTURES_BASE: base, PICTURES_BRANCH: branch },
  });
  failed = status !== 0;
} finally {
  git('worktree', 'remove', '--force', main);
  rmSync(work, { recursive: true, force: true });
}
if (failed) {
  console.error(
    branch.startsWith('renovate/')
      ? '\nAn update changes how the gallery looks. It is not merged by itself. To take it all the same, make a branch of your own with it and show the pictures there (CLAUDE.md).'
      : '\nThe gallery looks different from main, and this branch does not show that as meant. A fault: repair it. Meant: draw the pictures, commit them and show them in the description (CLAUDE.md, "A changed component is shown before and after").',
  );
  process.exit(1);
}
