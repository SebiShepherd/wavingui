import { execFileSync } from 'node:child_process';

/** What a picture is drawn from. A commit here after the run makes its list old. */
const DRAWN = ['src', 'css', 'gallery', 'theme-init.js', 'package.json', 'package-lock.json'];

interface Listed {
  readonly example: string;
  readonly view: string;
  readonly equal?: readonly Listed[];
}

/**
 * The views this branch changes on purpose: those in the `pictures.json` it
 * commits with its pictures, which the description then shows (CLAUDE.md, "A
 * changed component is shown before and after"). Nothing else counts, so a
 * change nobody has looked at stays red, also beside one that is meant.
 *
 * Never on a branch of the update tool. It merges its own pull requests
 * when the checks are green, so there the list would be a way past the check
 * with no person on it. Who wants such a change makes a branch of their own.
 */
export function meantViews({ cwd, branch, base }: { cwd: string; branch: string; base: string }): {
  views: Set<string>;
  why: string;
} {
  const none = (why: string) => ({ views: new Set<string>(), why });
  if (branch.startsWith('renovate/')) return none('an update changes no picture on purpose');
  const git = (...args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  const file = git('diff', '--name-only', '--diff-filter=AMR', base, 'HEAD', '--', 'docs/evaluator/pictures/*/pictures.json');
  if (!file) return none('this branch commits no pictures');
  const { head, examples } = JSON.parse(git('show', `HEAD:${file}`)) as {
    head: string;
    examples: { shown: Listed[]; beyond: Listed[]; gone?: { example: string }[] } | null;
  };
  // Not what comes in from main with a merge: that is compared with main.
  const later = git('log', '--first-parent', '--no-merges', '--format=%h', `${head}..HEAD`, '--', ...DRAWN);
  if (later) return none(`the pictures are of ${head}, and ${later.split('\n').at(-1)} changed something after them`);
  const all = [...(examples?.shown ?? []), ...(examples?.beyond ?? [])].flatMap((one) => [one, ...(one.equal ?? [])]);
  const views = new Set(all.map(({ example, view }) => `${example}/${view}.png`));
  for (const { example } of examples?.gone ?? [])
    for (const view of ['wide-light', 'wide-dark', 'narrow-light', 'narrow-dark']) views.add(`${example}/${view}.png`);
  return { views, why: `${file} lists ${views.size}` };
}
