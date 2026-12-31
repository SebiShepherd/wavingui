import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { meantViews } from '../e2e/meant';

describe('which pictures a branch changes on purpose', () => {
  let cwd: string;
  let base: string;
  const git = (...args: string[]) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...args], { cwd, encoding: 'utf8' }).trim();
  const commit = (path: string, text: string) => {
    mkdirSync(join(cwd, path, '..'), { recursive: true });
    writeFileSync(join(cwd, path), text);
    git('add', '-A');
    git('commit', '-qm', path);
    return git('rev-parse', '--short', 'HEAD');
  };
  const pictures = (head: string) =>
    commit(
      `docs/evaluator/pictures/${head}/pictures.json`,
      JSON.stringify({
        head,
        examples: {
          shown: [{ example: 'toast', view: 'wide-light', equal: [{ example: 'frame', view: 'wide-light' }] }],
          beyond: [{ example: 'toast', view: 'wide-dark', equal: [] }],
          gone: [],
        },
      }),
    );
  const meant = (branch = 'a-change') => meantViews({ cwd, branch, base });

  beforeEach(() => {
    cwd = mkdtempSync(join(tmpdir(), 'meant-'));
    git('init', '-qb', 'main');
    base = commit('src/a.ts', '1');
  });
  afterEach(() => rmSync(cwd, { recursive: true, force: true }));

  it('is what the committed pictures list, shown or not', () => {
    pictures(commit('src/a.ts', '2'));
    expect([...meant().views]).toEqual(['toast/wide-light.png', 'frame/wide-light.png', 'toast/wide-dark.png']);
  });

  it('is nothing without pictures of this branch', () => {
    pictures(commit('src/a.ts', '2'));
    base = git('rev-parse', 'HEAD');
    commit('src/a.ts', '3');
    expect(meant().views.size).toBe(0);
  });

  it('is nothing when a component or a package changed after them', () => {
    pictures(commit('src/a.ts', '2'));
    commit('package-lock.json', '{}');
    expect(meant()).toMatchObject({ views: new Set(), why: expect.stringContaining('changed something after them') });
  });

  it('is never anything on a branch of the update tool', () => {
    pictures(commit('src/a.ts', '2'));
    expect(meant('renovate/npm-minor-and-patch').views.size).toBe(0);
  });
});
