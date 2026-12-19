# Spec 0008: kit copies and stale kit versions in the products

- Status: **plan, waiting for approval** (sponsor review: @SebiShepherd on #36)
- Started: 2026-12-18
- Issue: wavingui#35 (question and overturn criterion, answered "passt" by the
  sponsor in chat on 2026-12-18)
- Research: `docs/research/kit-drift.md`, committed on this branch before this
  packet, written by an agent that knew only the question
- Appetite: one evening for the kit (a tool, a preset, a line of `.npmrc`, the
  README), then one short pull request per product; no code in this packet

## Brief

- Objective: a product that uses the kit can neither keep its own copy of a
  kit component without CI saying so, nor stay on an old kit tag without a
  pull request that offers the new one; and no product's install breaks the day
  its CI reaches npm 12
- Output: first wavingui#6 on main as release v0.7.5; then
  `tools/check-kit-copies.mjs`, shipped in the package and versioned
  with it; `default.json`, a Renovate preset at the root of this repository;
  `allow-git=root` in this repository's `.npmrc`; the README and
  `skills/wavingui/SKILL.md` brought in line; release v0.8.0. In each product
  that uses the kit, one pull request with `renovate.json`, `.npmrc` and the
  CI step. One step for the sponsor: installing the Renovate GitHub App
- Boundaries: decided by the sponsor on 2026-12-18. Not here: the general
  kagami rule that every product declaring a shared dependency wires the bot
  and the check, and the limit on how far behind a product may be (a separate
  kagami packet); migrating Hikaru, which hikaru#778 owns. Hikaru's numbers
  below are measured for information only and nothing in Hikaru is changed
- Products in scope, measured not assumed: every repository the KagamiAgent app
  can read was searched for `SebiShepherd/wavingui` in any `package.json`. Two
  declare the kit: WavingPanel (`package.json`) and KnowYourLimit
  (`app/package.json`). Three declare the brand, the other git tag dependency
  of the family: this repository, WavingPanel and KnowYourLimit

## The research against the criteria

The criteria of wavingui#35, judged on the research:

1. **"A widespread standard tool already covers both for a library included by
   git tag": half met.** Stale versions are covered. Renovate's npm manager
   strips `github:` and, when the part after `#` looks like a version, looks the
   dependency up with the `github-tags` datasource and proposes the newest tag
   by pull request (research 2, `dependency.ts`). Dependabot does the same
   according to its source, not its documentation. Copies are not covered:
   jscpd finds duplicated code, ESLint can forbid imports, react-scanner counts
   usage, but none of them knows which names and files are the kit's (research
   3). So the standard tool is set up for versions (D2) and only the copy check
   is built (D1).
2. **"Established design systems describe local copies of their components as
   the intended way": not met.** One does, shadcn/ui, and as its whole model:
   "This is not a component library. It is how you build your component
   library." It ships `--diff` to compare a copy with its source, a manual
   comparison, not a lock. The kit is a library installed by version, the
   opposite model, so shadcn/ui argues for nothing here except that a copy needs
   a tool that compares it to its source, which is what D1 is.

Per element of this plan:

- supports: D1, a copy check that the kit ships: research 4, "Nur die
  Bibliothek weiß, welche Bausteine sie exportiert", and its knowledge
  "ändert sich mit jeder Version. Deshalb gehört es versioniert in die
  Bibliothek"
- modifies: D1, the vehicle: the research names an ESLint config as one way,
  after Atlassian's plugin (a secondary source). This plan ships a node tool
  instead, because no product that uses the kit runs ESLint (Baseline)
- supports: D1, a way to exempt a wrapper: Kalinichenko, "A wrapper is not
  automatically a problem"; the expiry of an exception follows the One Version
  Rule, "Exceptions <1 month are always approved"
- supports: D2, Renovate for `github:owner/repo#vX.Y.Z`: research 2
- modifies: D2, the leading `v`: the research did not read whether Renovate
  counts `v0.7.4` as a version. D2 makes that a measured step before any
  product is changed
- supports: D2, a shared preset: Renovate's presets "want the same custom
  config across all or most of them", referenced as `github>owner/name`
- supports: D4, `allow-git`: npm's v12 documentation, "As of npm 12 the
  default is `none`"
- modifies: D4, the report that `allow-git=root` refuses a root git dependency
  (npm/cli 9189, secondary in the research): measured here on npm 12.2.3, it
  does not for these products (D4)

## Deviations from the research

- **A node tool, not an ESLint plugin (D1).** The research points at
  Atlassian's model. Its point is that the knowledge travels with the
  library's version; that is kept. Its vehicle is not: neither WavingPanel nor
  KnowYourLimit has ESLint, and both already run the kit's
  `tools/check-ui-text.mjs` in CI. An ESLint plugin would add ESLint, a config
  and a plugin to two products for one rule. Hikaru runs ESLint 8, but Hikaru
  is hikaru#778's.
- **Exceptions expire (D1).** The research asks for an exception list with a
  reason. This plan adds a date at most 31 days ahead, from the One Version
  Rule, and does not list wrappers at all: a file that imports the kit
  component it is named after is recognised as a wrapper by the tool.
- **The brand rides with the kit (D2).** Not asked by the research or the
  sponsor: the preset groups `@wavingeye/brand` with `@wavingeye/ui`. Same
  dependency form, same drift (three tags behind in two places, Baseline), one
  pull request instead of two.

## Baseline (measured 2026-12-18)

**Kit and brand pins**, from each product's `package.json` on its default
branch and the tags of wavingui and wavingbrand:

| Product | Kit pin | Tags behind v0.7.4 | Brand pin | Tags behind v0.4.0 |
| --- | --- | --- | --- | --- |
| WavingPanel | `#v0.7.3` | 1 | `#v0.3.0` | 1 |
| KnowYourLimit `app/` | `#cf148b2` | not on a tag: a commit of the open wavingui#6, not on main | `#v0.1.0` | 3 |
| wavingui | | | `#v0.1.0` (dev) | 3 |

**npm in CI**, read from setup-node's "Environment details" in the job logs
of each repository's latest run on main, and from the image the WavingPanel
deploy builds in:

| Repository | Job | node | npm |
| --- | --- | --- | --- |
| WavingPanel | app | v26.14.0 | 11.21.3 |
| WavingPanel | framework gates | v24.23.0 | 11.21.3 |
| WavingPanel | deploy (`node:26-alpine` in `/usr/local/sbin/deploy-wavingpanel` and the `Dockerfile`) | | 11.21.3 |
| KnowYourLimit | all six jobs | v24.22.3 | 11.19.1 |
| wavingui | both jobs | v24.24.0 | 11.21.3 |
| wavingbrand | build | v24.24.0 | 11.21.3 |

No job runs npm 12. npm 12.2.3 is published (the npm notice in the D4 test).

**Git dependencies per lockfile** (`"resolved": "git+`): WavingPanel 3 (kagami,
wavingbrand, wavingui), KnowYourLimit root 1 (kagami), KnowYourLimit `app/` 2
(wavingbrand, wavingui), KnowYourLimit `e2e/` 0, wavingui 1 (wavingbrand).
Every one is declared in the project's own `package.json`, none comes in
through another package.

**Copies**, by the rules of D1 run as a scratch script over each default branch
(tests, `e2e/`, `dist/` and `node_modules/` left out), against v0.7.4's 114
value exports and 27 component modules:

| Product | Hits | Files |
| --- | --- | --- |
| WavingPanel | 0 | 0 |
| KnowYourLimit | 1: `Row`, declared in `app/src/settings.tsx`, a settings row the kit has as `Row` | 1 |
| Hikaru (information only) | 99, among them `Workspace.tsx` and `RAIL_STANDIN`, the rail that started wavingui#35 | 28 |

A first version of the rules flagged `web/src/labels.ts` in WavingPanel
because the kit has a module `labels`, and `initial` in Hikaru because the kit
exports a helper of that name. Both are the product's own and gave the rules of
D1 their two limits: file names only for component modules, declared names only
when they start with a capital letter or `use`.

**What the products already run.** WavingPanel and KnowYourLimit run
`node node_modules/@wavingeye/ui/tools/check-ui-text.mjs` in CI
(`check:ui-text`, `ui-text`). Neither has ESLint. Both have `typescript`
5.9.3, which `check-ui-text.mjs` imports.

**Renovate and Dependabot.** A search of every issue and pull request in the
account for authors `app/renovate` and `app/dependabot` finds 0. Hikaru holds a
`renovate.json` that has never run: the app is not installed anywhere.

## D1: the copy check

`tools/check-kit-copies.mjs`, beside `tools/check-ui-text.mjs`, shipped
through `files` like it, run in a product as

```
node node_modules/@wavingeye/ui/tools/check-kit-copies.mjs [files...]
```

With no arguments it reads every tracked `.ts` and `.tsx` file of the product,
as `check-ui-text.mjs` does, without `*.spec.*`, `*.test.*`, `e2e/` and `dist/`.

**Where the list comes from.** No list is written by hand. The tool resolves
`../dist/index.d.ts` from its own location, so it always reads the kit version
that is installed beside it, and asks TypeScript's checker for the module's
exports (`getExportsOfModule`, aliases resolved). On v0.7.4 that is 144
exports, 114 of them values, the same 114 a scan of the declaration files
finds. The component modules are the files `dist/index.d.ts` re-exports whose
name starts with a capital letter: 27 on v0.7.4. The same `typescript` that
`check-ui-text.mjs` already needs, no new dependency.

**What it flags.**

1. A file whose name, without extension, is a component module of the kit
   (`Toast.tsx`, `Workspace.tsx`), unless the file imports from
   `@wavingeye/ui` at least one export of that module: then it is a wrapper.
2. A top level declaration (`function`, `const`, `let`, `class`, exported or
   not) whose name is a value export of the kit and starts with a capital
   letter or with `use` (`Row`, `FOCUS_RING`, `useToast`), unless the same file
   imports that name from `@wavingeye/ui`, renamed or not: then it is a
   wrapper. Lower case helpers (`initial`) are not flagged; they collide by
   accident (Baseline).

Each finding names the file, the line, the kit export and the kit version, and
says the three ways out: use the kit's export, rename the product's own thing,
or add a dated exception.

**Exceptions.** In the product's `package.json`:

```json
"wavingui": {
  "localCopies": [
    { "name": "Row", "file": "src/settings.tsx", "reason": "why the kit's Row does not fit yet", "until": "2027-01-15" }
  ]
}
```

An entry needs all four fields. An `until` in the past fails the run, and so
does one more than 31 days ahead of the day the check runs, so a far date
cannot be merged. A longer exception is a sponsor's decision, written as a new entry
each month. This is the One Version Rule's "Exceptions <1 month are always
approved", without its director: the sponsor is the one who signs.

**What it is not.** It does not compare source text, so a copy renamed on
purpose passes; jscpd would find that and is not added until a renamed copy is
found. It does not judge old versions, D2 does: a product on an old tag is
checked against the old tag's exports, which the research calls correct.

**Its own test.** A unit spec in the kit runs the tool over a fixture product
with a planted copy (fires), a wrapper that imports what it is named after
(silent), an expired exception (fires) and an exception 40 days ahead (fires),
against the built `dist/`. The kit does not run the check on itself: it
declares every one of those names.

**In each product**, one pull request:

- the kit bumped to v0.8.0, the first tag that carries the tool;
- `"check:kit-copies": "node node_modules/@wavingeye/ui/tools/check-kit-copies.mjs"`
  in `package.json` (`app/package.json` in KnowYourLimit), with the same file
  selection the product already gives `check:ui-text`;
- the script run in the CI job that runs `check:ui-text`, the line after it;
- in KnowYourLimit, `Row` in `app/src/settings.tsx` resolved by one of the
  three ways out, chosen in that pull request.

## D2: the Renovate preset

`default.json` at the root of this repository. Renovate reads it for a preset
named `github>SebiShepherd/wavingui`: "For the default preset, `default.json`
will be checked", from the default branch. It is not in `files` and not tied
to a tag on purpose: a preset pinned to a kit tag would itself fall behind.

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "description": "The WavingEye kit and brand move together: one pull request per release round.",
  "packageRules": [
    {
      "matchDepNames": ["@wavingeye/ui", "@wavingeye/brand"],
      "groupName": "WavingEye kit"
    }
  ]
}
```

Each product's `renovate.json`, at its root:

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["github>SebiShepherd/wavingui"],
  "packageRules": [
    { "matchPackageNames": ["*"], "enabled": false },
    { "matchDepNames": ["@wavingeye/ui", "@wavingeye/brand"], "enabled": true }
  ]
}
```

The second half keeps Renovate to the kit and the brand in these products,
which pin their other dependencies by hand today (decided by the sponsor,
below). This repository
gets the same file for its `@wavingeye/brand` dev dependency. A repository that
holds a Renovate config on its default branch counts as onboarded ("commit a
Renovate configuration file to your default branch to manually onboard"), so
the files land before the app is installed and no onboarding pull request with
a different config comes first.

**The leading `v`, measured before any product changes.** The research did not
read whether Renovate's version check passes `v0.7.4`. The build runs the
Renovate CLI, a pinned version, against a fresh clone of WavingPanel with the
product file above and the preset from this branch, without the app:

```
npx renovate@<pinned> --platform=local --dry-run=lookup
```

with a read only token for the tag lookups. Pass: the log shows
`@wavingeye/ui` with datasource `github-tags`, current value `v0.7.3`, new value
the newest kit tag with its `v`, and the group `WavingEye kit`; the brand the
same. Fail is any of: the dependency skipped, a new value without `v` (no such
tag exists, so the install would break), or no group. On a fail the build
stops before any product file is merged and reports the log; the options then
are the sponsor's. The same run over KnowYourLimit records what Renovate does
with a commit pin (the research says it is handled as a digest) and is
reported, not judged.

**Measured on 2026-12-18: pass.** Renovate 45.43.1 in `node:26-bookworm-slim`
(npm 11.21.3), the product file committed locally in fresh clones of
WavingPanel `7b8f5d1` and KnowYourLimit `1a5533c`, `extends` pointed at the kit
pull request's branch. WavingPanel: `@wavingeye/ui` with datasource
`github-tags`, `v0.7.3` to `v0.7.5`, the brand `v0.3.0` to `v0.4.0`, both in
one branch `renovate/wavingeye-kit` of the group `WavingEye kit`. KnowYourLimit:
the brand the same; the kit's commit pin is a digest update to the head of main,
not to a tag, so a product on a commit stays on one until its own pull request
moves it. The log excerpt is on the kit pull request. The tag lookups ran with
the KagamiAgent installation token, not a read only one; a lookup run writes
nothing.

## D3: the sponsor's step

Only the account owner can install a GitHub App. After the product pull
requests of D1 and D2 are merged:

1. Open https://github.com/apps/renovate and click **Install** (it reads
   **Configure** if the app is already installed somewhere).
2. Choose the account **SebiShepherd**.
3. Under "Repository access" choose **Only select repositories**.
4. In **Select repositories** pick exactly three: **wavingui**,
   **WavingPanel**, **KnowYourLimit**.
5. Click the green **Install** at the bottom of the page.

Not "All repositories": Hikaru holds a `renovate.json` that extends
`config:recommended` and would start raising pull requests for every
dependency, which is hikaru#778's to decide. If the app then opens a page of
Mend's asking for a sign in, the build session reads it with the sponsor
rather than this plan guessing it: Renovate's installation guide describes only
GitHub's screens.

Done when: the build session sees a Renovate run in each of the three
repositories (a pull request, or a branch `renovate/...`) on the next kit tag,
and records it here.

## D4: npm 12 and `allow-git`

No CI job runs npm 12 today (Baseline), so nothing is broken. npm 12 is
published and refuses these products' installs by default. Measured on
2026-12-18 in `node:26-alpine`, with a project holding only
`"@wavingeye/brand": "github:SebiShepherd/wavingbrand#v0.4.0"`:

| npm | `.npmrc` | `npm config get allow-git` | Install |
| --- | --- | --- | --- |
| 11.19.1 | none | `all` | not tried |
| 11.21.3 | none | `all` | not tried |
| 11.21.3 | `allow-git=root` | `root` | installs |
| 11.21.3 | `allow-git=none` | | refused: "Fetching packages of type "git" have been disabled" |
| 12.2.3 | none | `none` | refused: "Refusing to fetch "@wavingeye/brand@github:SebiShepherd/wavingbrand#v0.4.0"" |
| 12.2.3 | `allow-git=root` | | `npm install` and then `npm ci` install, 15 packages |

So npm 11 already knows the setting and accepts `root` without a warning, and
npm 12 with `root` installs a git dependency declared at the root. The report
in npm/cli 9189 (secondary, from the research) did not reproduce for this
form. `root` allows only dependencies declared in the project's own
`package.json`, which every git dependency here is (Baseline).

`allow-git=root` goes, as one line, into:

- `.npmrc` of this repository;
- WavingPanel `.npmrc`, and the `Dockerfile` copies it beside `package.json`
  (`COPY package.json package-lock.json .npmrc ./`), so the image build reads
  it too; the deploy script builds in the checkout and finds it there;
- KnowYourLimit `.npmrc` (kagami) and `app/.npmrc` (kit and brand): `npm ci
  --prefix app` reads the project config of `app/`. `e2e/` has no git
  dependency and gets none.

### Changing a tag under `root` (wavingui#39, measured 2026-12-19)

The table above measured a first install. Changing the tag of a kit already in
the lockfile is a different path, and plain `npm install` refuses it. Measured
on npm 11.21.3 in a copy of WavingPanel main `1ba7c2e` (kit `v0.8.0`, commit
`045e047`), the tag changed to `v0.7.5` (commit `12406c0`):

| `.npmrc` | Command after changing the tag | Result |
| --- | --- | --- |
| `allow-git=root` | `npm install`, no `node_modules` | refused: "Refusing to fetch "@wavingeye/ui@git+ssh://git@github.com/SebiShepherd/wavingui.git#12406c0..."" |
| `allow-git=root` | `npm install` after `npm ci` | refused, the same |
| `allow-git=root` | `npm install`, spec written as `git+ssh://...#v0.7.5` | refused, the same |
| `allow-git=root` | `npm install -D github:SebiShepherd/wavingui#v0.7.5` | refused, the same |
| none | `npm install` | installs, lockfile at `12406c0` |
| `allow-git=root` | `npm install --package-lock-only --no-audit --ignore-scripts` | writes the lockfile at `12406c0` |
| `allow-git=root` | then `npm install`, or `npm ci` | installs |

The refused commit is the new one. Cause, read in npm 11.21.3's source: when
npm unpacks a package, `reify.js` lets a git dependency through under `root`
only if one of its incoming edges from the project root is valid. For a git
edge with a named ref, `dep-valid.js` compares the ref against the one recorded
in the lockfile's root entry (`packages[""]`), and that entry still holds the
old tag until the lockfile is saved after unpacking. So the edge counts as
invalid, the package as non-root, and the fetch is refused. Without a lockfile
there is nothing to compare, which is why the first install works; `npm ci`
works because the lockfile already matches. The form of the spec
(`github:` or `git+ssh`) does not matter. Upstream: npm/cli#10373, open, fix
proposed in npm/cli#10379.

`--package-lock-only` resolves without unpacking, so the check never runs and
the new lockfile carries the new tag. That is also what Renovate runs by
default (`npm install --package-lock-only --no-audit --ignore-scripts`, its
npm manager's `post-update/npm.ts`), so D2's pull requests are not affected.
`root` stays; a person who changes a tag by hand runs:

```
npm install --package-lock-only
npm install
```

Removed when: npm ships the fix for npm/cli#10373 in the version the products
use; a plain `npm install` after a tag change is the test.

## Order of the build

1. **wavingui#6 onto main as its own release, v0.7.5.** State on
   2026-12-18: its CI was green on its last push (`cf148b2`), and GitHub
   reports it not mergeable. It branched from `704acea` (2026-10-19); main has
   41 commits since, among them the toast rework of v0.7.2 to v0.7.4. A trial
   merge onto main `d63d188`, not pushed, conflicts in four files:
   `src/Toast.tsx` (1 hunk), `gallery/Gallery.tsx` (1), `dist/Toast.d.ts` (1)
   and `dist/Toast.js` (2). Main holds none of its four changes (no
   `animationend` in `src/`, no danger option in `SplitButton`). The build
   takes a new branch from main, cherry picks the four commits, keeps main's
   toast placement and timing of v0.7.4 and applies #6's exit on
   `animationend` to it, regenerates `dist/` with `npm run build` rather than
   resolving it by hand, and runs `npm run check` and the gallery e2e. The
   pull request names #6 and #6 is closed with a link to it; #6's branch is
   left as it is. KnowYourLimit's acceptance is the sponsor's earlier one on
   0.4.3: the dialog leaves without a flash on WebKitGTK, checked again on the
   tag in KnowYourLimit's own pull request (step 5).
2. Kit pull request: D1's tool and its spec, `default.json`, `.npmrc`, this
   repository's `renovate.json`, README ("Using it in a product" gains the
   check, the preset and the `.npmrc` line) and `skills/wavingui/SKILL.md`;
   tag v0.8.0.
3. D2's measured run. A fail stops here.
4. WavingPanel pull request (D1, D2, D4 parts), under its own kagami packet,
   derived from this spec as 0007 was from WavingPanel's.
5. KnowYourLimit pull request, the same, moving `app/` from `cf148b2` to
   v0.8.0, which holds #6's fixes from step 1.
6. D3, the sponsor's step.

## What each mechanism is measured by, and the number that removes it

Measured at the end of each quarter, first on 2027-03-31, and written into a
`## Measured` section of this spec with the date: the pins and tags behind
from each product's `package.json`, the check's findings from its CI logs, the
Renovate pull requests from the tracker.

| Mechanism | Benefit, measured as | Removed when |
| --- | --- | --- |
| D1 copy check | findings on product pull requests, and how each ended: the kit's export used, a rename, or an exception; hits on each product's main (baseline: WavingPanel 0, KnowYourLimit 1) | two quarters in which more than half of the findings ended in an exception or a rename without the kit's export being used: the names flag the wrong things. Or four quarters with no finding on any pull request and 0 hits on every main: it is taken out of the products' CI and its spec stays in the kit |
| D2 preset and app | tags behind per product (baseline in the table above) and days from a kit tag to the merged bump in each product | two quarters in which more than half of the kit pull requests Renovate opened were closed unmerged or open longer than 30 days: nobody acts on them, and the app is uninstalled and the files removed |
| D4 `allow-git=root` | installs refused with "Refusing to fetch" in CI (baseline 0) | per repository, the day its lockfiles hold no `git+` resolved entry: the line has nothing left to allow |

D3 is a step, not a mechanism; it goes with D2.

## Not in this packet

- The kagami rule that binds every product with a shared dependency to the bot
  and the check, and the limit on how far behind a product may be, with
  exceptions after the One Version Rule. The research puts both in the
  framework; they are a separate kagami packet.
- Hikaru: its 99 hits and its migration are hikaru#778's.
- A source text comparison (jscpd) and a usage count (react-scanner): added
  when a renamed copy is found that D1 missed.
- Dependabot: Renovate's handling is read in its source and documented in its
  docs; Dependabot's is read in its source only.

## Decided by the sponsor (chat, 2026-12-18)

1. **Renovate covers only the kit and the brand in the products, for now.**
   Each product's `renovate.json` keeps its two `packageRules` (D2). Whether
   Renovate should take every dependency is a separate, later decision, and it
   gets its own research first.
2. **wavingui#6 goes onto main as its own kit release first**, so that
   KnowYourLimit can move from `cf148b2` to a tag. It is the first step of the
   build (Order of the build, step 1).

## Reference

All read 2026-12-18. Read in full unless marked.

- The research, `docs/research/kit-drift.md`, and through it:
  - npm Docs v12, `npm install`, option `allow-git`:
    https://docs.npmjs.com/cli/v12/commands/npm-install
  - Renovate source, npm manager, `dependency.ts`:
    https://raw.githubusercontent.com/renovatebot/renovate/main/lib/modules/manager/npm/extract/common/dependency.ts
  - Renovate Docs, Config Presets: https://docs.renovatebot.com/config-presets/
    (read through a summarising fetch; the quotes are verbatim)
  - Google Open Source, The One Version Rule:
    https://opensource.google/docs/thirdparty/oneversion/
  - Kalinichenko, Design System Usage Telemetry for Enterprise Platforms,
    2024: https://www.pathtoproject.com/blog/20240208-design-system-usage-telemetry-for-enterprise-platforms.md
    (practice blog, not a study)
  - shadcn/ui Docs: https://ui.shadcn.com/docs, and Changelog CLI v4:
    https://ui.shadcn.com/docs/changelog/2026-03-cli-v4
  - jscpd README: https://github.com/kucherenko/jscpd
  - Atlassian `@atlaskit/eslint-plugin-design-system`: **secondary**, known
    from search results only. It names the model; no decision here rests on it
  - npm/cli issue 9189: **secondary**, not read. Measured instead (D4)
- Renovate Docs, Installing and onboarding:
  https://docs.renovatebot.com/getting-started/installing-onboarding/ (read
  through a summarising fetch for D3; the quotes are verbatim)
- Renovate Docs, Config Presets, again for the `default.json` rule of D2:
  https://docs.renovatebot.com/config-presets/ (summarising fetch, quotes
  verbatim)
- Measurements of this packet: the CI job logs named in Baseline, the
  `package.json` and lockfiles of WavingPanel `7b8f5d1`, KnowYourLimit
  `1a5533c` and Hikaru `b5ddeff`, the npm runs of D4
- Read 2026-12-19, for D4's tag change (wavingui#39):
  - npm 11.21.3 source, `@npmcli/arborist` `lib/arborist/reify.js` (the
    `_isRoot` passed to `pacote.extract`), `lib/dep-valid.js` (git case and
    `lockedGitCommittish`), `pacote` `lib/fetcher.js` (`canUse`)
  - npm/cli issue 10373, "allow-git=root rejects a root git dependency with
    EALLOWGIT after its tag or branch changes in package.json", and its two
    reproductions: https://github.com/npm/cli/issues/10373
  - npm/cli pull request 10379 (title only, not read):
    https://github.com/npm/cli/pull/10379
  - Renovate source, `lib/modules/manager/npm/post-update/npm.ts`, main at
    `c41b735`, lines 290 to 312 (the `--package-lock-only` default):
    https://github.com/renovatebot/renovate/blob/main/lib/modules/manager/npm/post-update/npm.ts

## Done when

- [x] wavingui#6's four changes on main, released as v0.7.5, #6 closed (#37)
- [x] D1: `tools/check-kit-copies.mjs` and its spec merged, the spec firing on
  the planted copy, the expired and the too long exception and silent on the
  wrapper; tag v0.8.0
- [x] D2: `default.json` merged; the measured run passed, its log on the kit
  pull request
- [ ] D1, D2, D4 in WavingPanel merged, its CI green with the check running
- [ ] D1, D2, D4 in KnowYourLimit merged, its kit pin on a tag
- [x] D4 in this repository merged
- [ ] human: the sponsor installs the Renovate app for the three repositories
  (D3)
- [ ] the first Renovate run in each of the three repositories recorded here
