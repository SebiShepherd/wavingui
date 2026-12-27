---
name: wavingui
description: The rules for building any screen of a WavingEye product with @wavingeye/ui. Read before adding or changing a component, a screen, a colour, a piece of copy, or anything else a person sees. Covers the token-only rule, the budgets, the gallery rule, the UI-text rule and how a product sets its own accent.
---

# Building a screen with @wavingeye/ui

This skill ships inside the package, so it always matches the installed
version. The rules it summarises live in full beside it, in
`node_modules/@wavingeye/ui/docs/rules/`; read the one a change touches.

## Setup a product does once

- Import the kit's stylesheet **instead of** `tailwindcss`:
  `@import '@wavingeye/ui/wavingui.css';` It brings Tailwind, the theme, the
  motion utilities, the fonts and an `@source` for the kit's own classes.
- Load `theme-init.js` as a blocking script in `<head>` with
  `data-storage-key` naming where the product stores the theme choice. Never
  inline it: the target runtimes forbid inline script.
- Mount `useThemeSync(choice)` once at the root. Wrap the app in
  `LinkProvider` (the product's router link) and, if it is not in English,
  `LabelsProvider`.
- One copy of the kit per bundle. `modal.ts` counts open dialogs in module
  state, so two copies break the floating bar's hiding.
- `allow-git=root` in the `.npmrc` beside the `package.json` that declares
  the kit: npm 12 refuses git dependencies without it. To change the kit's
  tag by hand, run `npm install --package-lock-only`, then `npm install`; a
  plain `npm install` after the change is refused under `root` (npm/cli#10373,
  spec 0008, D4).
- A `renovate.json` extending `github>SebiShepherd/wavingui`, so a new kit tag
  arrives as a pull request (the README has the file).
- `check:kit-copies` in CI beside the UI-text check:
  `node node_modules/@wavingeye/ui/tools/check-kit-copies.mjs`.

## Rules

1. **Roles only.** Paint with role utilities (`bg-surface`, `text-muted`,
   `border-border`, `bg-accent`, `bg-scrim`). The default Tailwind palette is
   switched off, so `bg-red-500` produces nothing. No hex value, shadow or
   radius is written in a component. (`docs/rules/theme.md`)
2. **A product may change its accent and nothing else.** Generate the five
   accent roles (`accent`, `accent-strong`, `accent-soft`, `accent-on`,
   `accent-wash`) for light and dark with the brand's solver
   (`@wavingeye/brand`, `tools/theme.mjs`) and override them after the kit's
   import. Every other role stays the kit's.
3. **Reuse before building.** Same job, same component. Check the kit's
   exports before writing a control; a new shared component goes into the kit
   with a gallery section in the same change, never into the product.
   `check-kit-copies.mjs` fails a file named after a kit component, or a top
   level name the kit exports (`Row`, `useToast`), unless the file imports
   that from the kit (a wrapper) or `package.json` holds a dated exception
   under `wavingui.localCopies` (`name`, `file`, `reason`, `until` at most 31
   days ahead). (`docs/rules/ux-review-checklist.md`, section K)
4. **Budgets bound attention per state of a surface:** list row at most 3
   elements plus 1 exception marker; action bar at most 5 verbs, then overflow
   (`ACTION_BUDGET`); one chrome bar; one save affordance per settings scope.
   Over budget is a decision (replace, overflow, raise in writing, or ask the
   sponsor), never an append. (`docs/rules/surfaces.md`)
5. **No screen without a surface file** naming its reference product, what is
   taken, what is rejected, deviations and budget. (`docs/rules/surfaces.md`)
6. **Controls:** icon-only controls carry the kit's `Tooltip` and an
   `aria-label`, never `title`; targets are at least 24px; menus follow the APG
   pattern through `AnchoredPopover`; undo over "are you sure", a
   `ConfirmDialog` only for the irreversible. (`docs/rules/icon-only-controls.md`,
   `menus.md`, `action-bars.md`)
7. **Screen text has no em dash, no en dash and no spaced hyphen used as a
   dash.** Split the sentence or use a comma or colon; ranges use "to". Check:
   `node node_modules/@wavingeye/ui/tools/check-ui-text.mjs`.
   (`docs/rules/ui-text.md`)
8. **Every message has its place:** text at the field, `ConfirmDialog`,
   `Notice`, nothing, `Toast` or `InfoTip`, decided by one list and never by
   taste. A limit, a rule, a consequence, a state, an error or a step to take
   never stands behind a symbol. A long explanation is left out, shortened, said
   when it matters, linked, and only then put in an `InfoTip`. `check-kit-copies.mjs` fails a message box a
   product draws itself. (`docs/rules/messages.md`)
9. **Runtime-safe:** no inline script, no `eval`, no remote fonts or assets.
   Everything a screen needs ships with the product.

## Where things are

| Need | Use |
|---|---|
| App frame, rail, global bar | `AppFrame`, `Rail`, `TopBar` |
| Light and dark | `ThemeToggle`, `useThemeSync`, `theme-init.js` |
| Page with title and actions | `Page`, `PageHeader` |
| Queue and pick layout | `Workspace` |
| Buttons | `Button`, `IconButton`, `ButtonLink`, `SplitButton`; `busy` while an action runs (spinner, focus kept, no second click), never `disabled` for that; a `SplitButton` option with `tone: 'danger'` and an `icon` for the one that undoes the control |
| Form fields | class recipes in `field` (`FIELD_INPUT`, `FIELD_LABEL`, `FIELD_HINT`, `SEARCH_PILL`, `filterPill`). The field brings its distances: 8px under a `label` or `span` directly before it, 6px above a `p` directly after it, so write none (in a flex or grid parent, that parent's `gap`); between two fields 16px or more (`space-y-4`). A hint is one short sentence; a limit, a rule or a consequence stays visible and never goes behind a symbol |
| Text sizes | five steps, Tailwind's names, all in rem: `text-xs` 12 for a word in a shape (badge, key, table head, a time), `text-sm` 14 for everything read (body, label, hint, table, button), `text-base` 16 for a lead, a card title and long documents, `text-lg` 18 for a dialog title, `text-2xl` 24 for the page title. No `text-[13px]`. A text that is read gets `max-w-read`, about 80 characters |
| Status | `Badge` |
| A message that belongs to the page | `Notice` (`tone` info, success, warning, danger; `role` only when it appears while the page is open; `action`), 16px to its neighbours by itself; one at a time where possible (`docs/rules/messages.md`) |
| An explanation left over after leaving out, shortening, saying it in the result and linking | `InfoTip` beside the words it explains; above a field in `FIELD_HEAD` with the label |
| Records read across | `Table` (sortable, `width` per column), `Pager` under a paged list |
| A list of things with a kind, a status and actions | `RowList`, `Row` (`leading`, `trailing`, `actionAlign`), `KindTile` |
| Entry points to pages | `Tile` (`layout="entry"`, `tone`, `state` for a record's sections; `lines` for a status tile: two whole lines, then "and N more" via `labels.moreLines`, meta at the bottom of a stretched row; no `href` for a status area without a page: same card, no link) |
| Selection and bulk actions | `Checkbox`, `AvatarSelector`, `ActionBar`, `FloatingBar` |
| Feedback | `Toast` with `useToast` (bottom centre of the content area, above a floating bar, full width on a phone and past an `AppFrame` rail there too; on the page's own surface, `bg-overlay` with a border, accent Undo; a long message wraps beside its button, a host name only before its domain (`softBreaks`); leaves after a visible 6 s countdown only when nothing is lost, `tone: 'error'` and undo or action toasts stay until closed unless `actionElsewhere`), `ConfirmDialog`, `Skeleton*` |
| A path in a hierarchy | `Breadcrumb` (`items`, the last is the current level; folds to first, ellipsis, parent, current below 32rem) |
| The entries of a folder | `FileList` (kind, name, size, date, `actions`; columns from 42rem, the R1 phone row below; `loading`, `error`, `empty` as in `Table`); names break through `softBreaks`, never cut |
| Uploading files | `UploadButton` (the keyboard path, `busy` while it runs), `FileDrop` around the list for a pointer, `UploadList` (uploading with spinner and a native `<progress>` when the share is known, done, error with the product's reason and one `action`) |
| A modal task | `Dialog` (open and close with a motion; title and footer stay in view, a body taller than the screen scrolls between them and fades at its edge), `usePresence` for an overlay of your own |
| People | `Avatar`, `Person` |
| Brand mark | `BrandMark` with `mark` from `@wavingeye/brand/<product>/paths.json` |
