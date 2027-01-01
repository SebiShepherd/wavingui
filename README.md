# wavingui

The interface layer every WavingEye product shares: the theme "Paper", tokens,
fonts, components, the rules that bound them, and the gallery that proves them.
Brand identity and the colour contract live in
[wavingbrand](https://github.com/SebiShepherd/wavingbrand); this kit builds on
them and its CI holds the theme to the brand's floors.

```
npm ci
npm run check      # typecheck, build, unit specs, gates
npm run gallery    # the gallery, at http://localhost:4310
npm run e2e        # the built gallery under the runtime CSP, with state checks
npm run baselines  # re-render the one committed baseline; every other picture is drawn by a run (CLAUDE.md)
```

## Using it in a product

```
npm i github:SebiShepherd/wavingui#v0.8.0
```

npm 12 refuses git dependencies by default. One line in the `.npmrc` beside
that `package.json` allows the ones it declares itself:

```
allow-git=root
```

With that line, a plain `npm install` after changing the kit's tag is refused
("Fetching non-root packages of type "git" have been disabled", npm/cli#10373).
Write the lockfile first, then install:

```
npm install --package-lock-only
npm install
```

Renovate's pull requests already work this way. Spec 0008, D4, has the
measurement.

Peer dependencies: React 19, Tailwind 4.3, lucide-react.

```css
/* Instead of @import 'tailwindcss': */
@import '@wavingeye/ui/wavingui.css';
```

```html
<script src="/theme-init.js" data-storage-key="myapp.preferences"></script>
```

Copy `node_modules/@wavingeye/ui/theme-init.js` into the product's public
directory, or serve it from there. It is a file because no target runtime allows
inline script.

```tsx
import { AppFrame, LinkProvider, Rail, ToastProvider, useThemeSync } from '@wavingeye/ui';
```

Agents building a product read `node_modules/@wavingeye/ui/skills/wavingui/SKILL.md`,
which matches the installed version, and the full rules in `docs/rules/`. The
UI-text check runs in any product:
`node node_modules/@wavingeye/ui/tools/check-ui-text.mjs`.

The copy check runs in CI beside it, against the kit version installed:

```
node node_modules/@wavingeye/ui/tools/check-kit-copies.mjs [files...]
```

It fails on a file named after a kit component (`Toast.tsx`) or a top level
`Row`, `FOCUS_RING` or `useToast` of the product's own, unless the file imports
that from the kit, which makes it a wrapper. It also fails a message box drawn by
hand (a wash as ground, corners, padding), which is `Notice`. A copy that has to stay a while is
an exception in `package.json`, dated at most 31 days ahead:

```json
"wavingui": {
  "localCopies": [
    { "name": "Row", "file": "src/settings.tsx", "reason": "why the kit's Row does not fit yet", "until": "2027-01-15" }
  ]
}
```

A new kit tag reaches the product as a Renovate pull request. `renovate.json`
at the product's root extends this repository's `default.json`, which groups
the kit with the brand and says nothing about any other dependency. Both are offered
without a waiting time, and below 1.0 they never merge by themselves, because a version
changes screens: somebody takes it with pictures. A product with rules of its own names
them first in `extends`:

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["github>SebiShepherd/wavingui"]
}
```

Renovate runs only where its GitHub App is installed for the repository.

## A product's own accent

Every product uses the same theme except the accent. Generate the five accent
roles for light and dark with wavingbrand's solver and override them after the
import. Everything else stays the kit's, so a change here reaches every product
by a version bump.

## What is here

| Path | What it holds |
|---|---|
| `css/wavingui.css` | the theme, light and dark, the motion utilities, the classes components depend on, the fonts |
| `css/fonts/` | Instrument Sans and IBM Plex Mono, with their OFL licences |
| `src/` | components, shell, theme functions, `LinkProvider`, `LabelsProvider` |
| `dist/` | the build of `src/`, committed so a git install needs no compile; `gates/check-dist.mjs` keeps it exact |
| `theme-init.js` | the pre-paint theme script |
| `gallery/` | every component in every state, no network |
| `e2e/` | the gallery checks, and what photographs every component before and after a change |
| `docs/design/surfaces/`, `kagami.config.mjs`, `CLAUDE.md` | the change process: what CI asks of a change, and how its pictures are made |
| `gates/` | the theme against the brand's floors, the palette reset, dist/ against a fresh build |
| `tools/check-ui-text.mjs` | the UI-text rule, shipped for products to run |
| `tools/check-kit-copies.mjs` | the copy check, shipped for products to run |
| `default.json` | the Renovate preset products extend; read from main, not from a tag |
| `docs/rules/` | the rules: theme, surfaces and budgets, menus, icon-only controls, action bars, gallery, UI text, templates, which message goes where, the UX review checklist |
| `skills/wavingui/` | the rules for agents, shipped in the package |
| `docs/specs/`, `docs/research/` | why the kit is shaped this way |

## Layers above the page

The kit uses a fixed z-order: 10 raised inside a component, 30 floating bars,
40 menus and pickers, 50 dialogs, popovers and toasts, 60 tooltips. A new layer
is a decision recorded here.

## Releasing

A version is a git tag on a commit whose gates are green. `dist/` is committed
and checked against a fresh build, so the tag is the release.

## Licensing

Code: Apache-2.0 (`LICENSE`). Fonts: SIL Open Font License 1.1, licences beside
the files in `css/fonts/`. The WavingEye mark is not part of this repository;
products pass it in from wavingbrand, under wavingbrand's terms.
