# Spec 0001: the kit

Status: **waiting for approval, approved with the review named here**
(sponsor review: @SebiShepherd on #74). Until that review exists it is not
approved.

From 2026-10-18 to 2026-12-29 this line said "approved 2026-10-18". It was
written in the session that wrote the specification, and no review and no words
of the sponsor were kept for it. What he did decide since then stands in the
sections below with its date.

**Corrected on 2026-12-29**, each marked at its place: who uses the kit; how the
brand's floors are checked; the ways out of a component's look; how pictures are
taken; releases; the browser floor; the type scale; the answers to the two
questions. The list of references was missing and is added. The names of websites
in the examples are invented.

The sections "Changed in v…" say what was true of that version. Where two of them
differ, the later one holds, and where specifications 0002 to 0011 differ from
this one, they hold. A
change of the kit from here on gets a specification of its own, so that this text
stays the one that was approved.

Inputs: [`../research/outward.md`](../research/outward.md) (what the reference
kits do) and [`../research/inward.md`](../research/inward.md) (what Hikaru has).
Step 3 of kagami's `deliver` loop.

## What the kit is for

Every WavingEye product with a screen gets the same visual and interaction layer
without re-deciding it, and a change to that layer is made once and reaches
every product by a version bump. The kit owns what a screen is made of: tokens,
fonts, primitives, templates, the rules that bound them, and the machinery that
proves them. It does not own what a screen is for. UX and product decisions
stay with each product.

## What every product with accounts shares (decided 2026-12-05)

The line above, the kit owns what a screen is made of and not what it is for,
left a grey zone: blocks that are not one product's business but that every
product with sign-in needs. Hikaru built them outside its `ui/` folder
(`auth/AuthShell.tsx`, `shell/AccountMenu.tsx`, the sessions and passkeys of
`settings/platform/SecuritySection.tsx`), the first extraction of the kit took
only `ui/`, and WavingPanel then built its own versions of the same things.

Sponsor decision of 2026-12-05 (in the WavingPanel build session, see #9):
one pattern for the same process in every app. So:

- **A product with accounts takes these from the kit and does not build its
  own:** the frame of every screen outside the app (sign-in, recovery, reset),
  the account menu with sign-out, and the rows that show where one is signed
  in and with which passkeys. A product needing something the kit version
  lacks extends the kit, it does not fork the block.
- **Where one product already has the block, it moves into the kit as that
  product has it** (#10, #11 from Hikaru, #9 next); the second product does
  not get a second design.
- **Exception: products without accounts.** KnowYourLimit has no account, no
  server and no sign-in ("No account, no telemetry, no server", its README),
  so none of these blocks applies to it. Such a product uses the rest of the
  kit and simply has no sign-in screens.
- **Before building any shared interaction in a product** (account, sign-out,
  navigation, settings, confirmations), look in the kit and in Hikaru first.

## Where it sits

```
wavingbrand   identity (mark, brand colours), role vocabulary, theme solver
     |
wavingui      theme values, non-colour tokens, fonts, components, rules, gallery
     |
products      Hikaru (web, portal), KnowYourLimit, later ones
```

*Correction, 2026-12-29:* WavingPanel and KnowYourLimit use the kit today. Hikaru,
from which it was taken, still has its own copies.

wavingbrand keeps colour as identity and the contract every theme must satisfy.
wavingui supplies a theme that satisfies it and everything that is not colour.
The kit's CI runs wavingbrand's `tools/validate.mjs` against its own theme, so a
theme that breaks the brand's floors cannot ship.

*Correction, 2026-12-29:* the kit has a check of its own, `gates/check-theme.mjs`.
It takes the floors from the brand's package, so what it holds is the same.

## Decisions this spec makes

Each is argued from the research; the alternatives are in the exclusions.

1. **One versioned package, installed from a git tag.** Name `@wavingeye/ui`,
   next to `@wavingeye/brand`, consumed as
   `github:SebiShepherd/wavingui#vX.Y.Z`. The goal is "change once, every app
   follows", which a package gives and a copy-in registry does not
   (outward: distribution). Divergence goes through escape hatches on every
   component (`className`, `data-slot`), not through copies.
   *Correction, 2026-12-29:* no component carries `data-slot`, and only some take
   `className`. A product that needs something else extends the kit.
2. **Extraction first, unchanged.** v1 moves the generic set out of Hikaru with
   its behaviour and appearance intact, decoupled from Hikaru's router, API and
   copy. Redesigning while moving would re-baseline every screen twice and make
   the move unreviewable (Hikaru's rule 4: restructure before extension).
3. **Tailwind v4 is the styling contract.** The kit ships one CSS entry with
   `@theme`, the `.dark` override, `@utility` definitions, the classes
   components depend on, `@font-face` with relative URLs, and an `@source` that
   points Tailwind at the kit's own files, so a consumer adds one import and
   nothing else (inward risks 3 and 4).
4. **The gallery is the kit's product surface, built without Storybook.** A
   standalone Vite page with no login and no network, every component in every
   state, both themes, shot by Playwright. This keeps Hikaru's existing decision
   (`surfaces/gallery.md`) and its existing harness (outward: state coverage,
   Playwright `mount()` as the reference closest to it).
   *Correction, 2026-12-29:* since v0.11.0 every part is photographed before and
   after a change, narrow and wide, light and dark, and the pull request shows
   what differs. There are no committed pictures of the gallery any more, except
   one pair.
5. **The kit ships its rules for agents.** A skill inside the package, matched
   to the installed version, states the budgets, the token-only rule, the
   gallery rule and the UI-text rule, so an agent building any product reads
   the kit's rules for the version that product has installed (Porsche v4
   pattern, outward).
6. **Every consumer surface must work in every target runtime.** No inline
   script, no eval, no remote asset, fonts as files, CSS only. This satisfies
   Tauri, Electron and MV3 content security policies at once (outward:
   runtimes). The pre-paint theme snippet ships as a file for that reason.

## Capabilities

Priority: **P1** is v1 and blocks the first consumer migration. **P2** is v1 if
it fits the packet. **P3** is a named follow-up, not in v1.

### Tokens and theme

| # | Capability | Reference behaviour | Exists in Hikaru | Gap | P |
|---|---|---|---|---|---|
| T1 | 22 colour roles, light and dark | role tokens fixed across themes (Carbon, shadcn) | all 22, same names | move; fix `subtle` (hikaru#592) | P1 |
| T2 | Palette utilities unavailable, roles only | `--color-*: initial` (Tailwind) | not enforced | reset the default palette in the kit CSS | P1 |
| T3 | Non-colour tokens: 3 shadows, radii, easing, 3 durations | tokens for every themable value | present except a bubble radius | move; add the missing radius as a token | P1 |
| T4 | Implicit roles named: scrim, tooltip, focus ring | named roles for every surface and state (Carbon layers) | written as literals | name them; the focus ring must reach 3:1 (WCAG 2.4.11) | P1 |
| T5 | Theme validated against wavingbrand floors in CI | brand-owned contract | `tools/check-brand.mjs` in Hikaru | run `validate.mjs` in the kit | P1 |
| T6 | Theme input expressed for the solver | DTCG source, compiled | `brand/themes/paper.json` exists in wavingbrand | decide values (sponsor question 1) | P1 |
| T7 | z-index scale | named layers | ad hoc 10 to 60 | tokenise | P2 |
| T8 | Type scale and spacing tokens | standard in every reference | absent; 100+ arbitrary sizes | follow-up, it touches every screen | P3 |
| T9 | High-contrast theme | Primer | absent | follow-up | P3 |

### Components

| # | Capability | Reference behaviour | Exists in Hikaru | Gap | P |
|---|---|---|---|---|---|
| C1 | Button, IconButton, ButtonLink | variants plus link rendering without a router dependency | yes; ButtonLink imports react-router | take a link component as a prop | P1 |
| C2 | Badge, Card, Page, Kbd, Checkbox, Skeleton | | yes | move | P1 |
| C3 | Avatar, Person | | yes | label props | P1 |
| C4 | Tooltip, AnchoredPopover, SplitButton | portal, flip, APG keyboard behaviour | yes | move | P1 |
| C5 | ConfirmDialog, Toast | focus trap, undo | yes | label props | P1 |
| C6 | FloatingBar, ActionBar, Workspace | | yes | breakpoints as props; decouple spec | P1 |
| C7 | `field.ts` recipes | exported class recipes | yes | move | P1 |
| C8 | BrandMark | mark from the brand package | reads an app file | take `paths.json` data from `@wavingeye/brand` | P1 |
| C9 | Copy as props with English defaults | label props or a labels context | hardcoded in seven places | add | P1 |
| C10 | HexColorPicker, SelectMenu, FilterMenu, SectionForm | | yes | presets as a prop | P2 |
| C11 | Menu, Select, Radio primitives | headless layer (Base UI) | absent; AccountMenu hand-rolls one | follow-up, decide Base UI there | P3 |
| C12 | Command palette shell | | domain-wired | follow-up | P3 |

### Shell

| # | Capability | Reference behaviour | Exists in Hikaru | Gap | P |
|---|---|---|---|---|---|
| S1 | AppFrame with rail, bar and main slots | | inside AppShell | extract the frame | P1 |
| S2 | Rail (56px icon navigation) | | Sidebar, tRPC-fed | items as props | P1 |
| S3 | ThemeToggle and theme functions (system, light, dark) | root attribute or class | yes, bound to server preferences | storage injected by the product | P1 |
| S4 | Pre-paint theme snippet as a file | no inline script (MV3, Tauri CSP) | inline in `index.html` | ship `theme-init.js` with a configurable key | P1 |

### Gallery and verification

| # | Capability | Reference behaviour | Exists in Hikaru | Gap | P |
|---|---|---|---|---|---|
| G1 | Standalone gallery, every state, both themes, no network | Storybook practice without Storybook | inside the authenticated shell | new Vite page with the generic sections | P1 |
| G2 | Visual baselines of the gallery | Chromatic modes; `toHaveScreenshot` | one 1280x720 frame | per theme, at the kit's frames | P1 |
| G3 | Component-state checks | interaction tests per story | `component-states.spec.ts`, `ink.ts` | move the generic part | P1 |
| G4 | Unit specs | | six specs | move, decouple from `support/` | P1 |
| G5 | axe on the gallery | axe per story (all references) | absent | add | P2 |
| G6 | UX-judge screenshots at 1440, 1024, 820 | | yes | move | P2 |
| G7 | kagami configuration for the kit | | n/a | `kagami.config.mjs`, gallery as the surface | P2 |

### Rules

| # | Capability | Exists in Hikaru | Gap | P |
|---|---|---|---|---|
| R1 | Theme budgets and control rules | `surfaces/theme.md` | move, correct the contrast figure | P1 |
| R2 | Menus, icon-only controls, action bars | `surfaces/menus.md`, `icon-only-controls.md`, `action-bars.md` | move the generic parts | P1 |
| R3 | Surface-file template and budgets | `surfaces/README.md` | move | P1 |
| R4 | UX review checklist, generic sections | `docs/specs/ux-review-checklist.md` B, C, E to K | move | P1 |
| R5 | UI-text rule and its check | `docs/design/ui-text.md`, `tools/check-ui-text.mjs` | move | P1 |
| R6 | Agent skill in the package | absent | write it from R1 to R5 | P1 |

### Distribution and runtimes

| # | Capability | Reference behaviour | Gap | P |
|---|---|---|---|---|
| D1 | Semver tags; a tag builds a release (correction, 2026-12-29: a tag builds nothing, see "v1 as built") | Primer, Porsche; wavingbrand's own release flow | add | P1 |
| D2 | Peer dependencies React 19, Tailwind 4.3, lucide-react; one copy of the kit per bundle | | declare; document the `modal.ts` singleton | P1 |
| D3 | Fonts with their OFL texts | OFL requires the licence to travel with the font | add both licences | P1 |
| D4 | Browser floor documented (Tailwind v4: Safari 16.4, Chrome 111, Firefox 128) | | write it; checking WebKitGTK is part of KYL's architecture step | P1 |
| D5 | Component status labels | Primer | follow-up | P3 |

## Consumers in v1

1. **Hikaru web** moves onto the kit and deletes its copies. Its screens must
   look the same, apart from the `subtle` fix and whatever sponsor question 1
   changes. This is a Hikaru packet on Hikaru's board.
2. **Hikaru portal** moves onto the kit. It shares nothing today, so it is the
   proof that the kit works for a consumer that did not grow it.
3. **KnowYourLimit** consumes it from its first screen.

*Correction, 2026-12-29:* 1 and 2 have not happened. So the acceptance criteria 3,
6 and 7 below, which speak of Hikaru, have never been checked. The kit was
proved by WavingPanel, which did not exist when this was written, and by
KnowYourLimit.

## Acceptance criteria

Each is checkable on the running gallery or in a consumer without reading code.

1. The gallery opens from a fresh clone with one install and one command, with
   the network disabled, and shows every P1 component in every variant,
   disabled, empty and busy state, in light and dark.
2. A Tailwind default palette class such as `bg-red-500` produces no style in a
   consumer.
3. Changing one role value in the kit and bumping the version changes that colour
   in Hikaru web and the portal with no edit in either repository.
4. Every text-carrying role pair in both themes clears wavingbrand's floors; the
   kit's CI fails when one does not.
5. Keyboard focus is visible on every interactive component at 3:1 or better
   against its surroundings.
6. Hikaru web's visual baselines show no difference after the move except the
   documented `subtle` change.
7. The portal renders with the kit's fonts, theme and components, in both
   themes.
8. A page using the kit loads under a content security policy of
   `script-src 'self'; style-src 'self'; font-src 'self'` with no violation in
   the console.
9. An agent in a consuming repository finds the kit's rules in
   `node_modules/@wavingeye/ui/` without network access.
10. Two products installing the kit never bundle two copies of it.

## Exclusions, with reasons

- **A shadcn-style copy-in registry**, alone or as a hybrid. With two products
  and one developer, pulling every change into every app by hand costs more
  than designing escape hatches, and drift is the failure being designed out.
  Revisit when a product needs to diverge structurally.
- **Moving existing components onto Base UI.** It is the reference's behaviour
  layer, and new primitives (C11) are where to decide it. Rewriting working,
  tested components during an extraction would make the move unreviewable.
- **Storybook and Chromatic.** Hikaru rejected Storybook for its gallery, and
  the Playwright harness already exists; Chromatic adds a paid service for one
  reviewer.
- **Type scale and spacing tokens (T8).** Right and overdue, but they change
  every screen of every consumer, so they get their own packet after the move.
  *Correction, 2026-12-29:* the type scale came with specification 0009 in v0.10.0,
  five steps from 12 to 24px, with the distances around fields and messages.
- **An i18n library.** Label props cover every current need.
- **Domain components** (tag colours, related records, module icon map,
  notifications feed): they stay in Hikaru. The account menu left this list
  with the decision of 2026-12-05 above (spec 0004).
- **Native toolkits (GTK, Qt) and React Native.** A native product would take the
  tokens only.

## Declared inventions

- The package name `@wavingeye/ui`, chosen to sit beside `@wavingeye/brand`.
- `theme-init.js` as a shipped file rather than a documented inline snippet,
  because every target runtime forbids inline script.
- Naming scrim, tooltip and focus-ring roles (T4). The references name layer and
  state roles; these three names are ours.

## References

*Added on 2026-12-29.* What the decisions above rest on, taken from the research
named at the top. Every page was opened and every quote checked again on
2026-12-29.

Products of the same kind:

- **GitHub Primer** is a package with versions: "Breaking changes to these
  components will result in a major version bump in the component package and
  Primer will provide a migration path"
  (<https://primer.style/product/getting-started/component-status/>, read
  2026-12-29). Taken for decision 1.
- **shadcn/ui** is the other way, copies in every product: "This is not a
  component library. It is how you build your component library."
  (<https://ui.shadcn.com/docs>, read 2026-12-29). Decided against in decision 1.
- **IBM Carbon**, one set of colour roles for every theme: "Tokens are universal
  and never change across themes"
  (<https://www.carbondesignsystem.com/building-blocks/foundations/themes/overview>,
  read 2026-12-29). Taken for T1 and for a product's own accent.
- **Porsche Design System**, rules for agents inside the package: the skill
  "ships inside the Porsche Design System npm packages, so it always describes the
  version your project actually uses"
  (<https://designsystem.porsche.com/v4/skills/knowledge/>, read 2026-12-29).
  Taken for decision 5.

What the tools and the places it runs in ask for:

- **Tailwind CSS**, decision 3: naming a source "is especially useful when you
  need to scan an external library that is built with Tailwind"
  (<https://tailwindcss.com/docs/detecting-classes-in-source-files>, read
  2026-12-29).
- **Playwright**, decision 4: a component test "runs against a small story gallery
  page served by your own dev server"
  (<https://playwright.dev/docs/test-components>, read 2026-12-29). The gallery is
  such a page, without Storybook.
- **Tauri and Chrome extensions**, decision 6: "Tauri restricts the Content
  Security Policy (CSP) of your HTML pages"
  (<https://v2.tauri.app/security/csp/>, read 2026-12-29), and under Chrome's
  default policy an extension "won't run inline Javascript or be able to evaluate
  strings as executable code"
  (<https://developer.chrome.com/docs/extensions/reference/manifest/content-security-policy>,
  read 2026-12-29).

## Questions for the sponsor

These are about what the kit should be, so they are yours. Everything else above
is settled by the research unless you overrule it.

1. **Theme values.** (a) Keep Paper exactly, fixing only `subtle`. Screens stay
   as they are. (b) Adopt the solver's output in full. One source of truth for
   values, but Paper loses most of its warm ground and its status colours get
   duller. Recommendation: **(a) now**, and make the solver reproduce Paper,
   which is wavingbrand#4's open problem, before switching.
2. **One look or one family.** (a) Every product uses Paper unchanged. (b) Every
   product may set its own accent hue through the solver, the rest stays
   shared. Recommendation: **(b)**, because it costs one input file per product
   and lets KYL be told apart from Hikaru at a glance, while everything that
   makes the screens work stays identical.

*Correction, 2026-12-29:* the kit was built with 1 (a) and 2 (b), and the commit of
that day calls both answered. The sponsor's words for it were not kept. He
settles both with this specification.

## v1 as built

Recorded against the capability table, so a reader can see what the first
build covered and what it moved.

- **Built:** T1 to T3, T5, T6 (Paper kept, `subtle` fixed to the solver's
  values), C1 to C9, C10 for HexColorPicker, S1 to S4, G1 to G4, G6, G7,
  R1 to R6, D1 to D4.
- *Correction, 2026-12-29:* two of these were not built. **D1:** a version is a tag,
  and no release is built from it; what a product installs is `dist/`, which is
  committed. **D4:** the browser floor is written down here and nowhere a product
  looks. **G2** was built and replaced, see decision 4.
- **Narrowed, T4:** only the scrim became a role (`--color-scrim`). The tooltip
  is the inverted `fg` on `bg` pair, and the focus indicator is `accent`, which
  the link floor already holds to 4.5:1; naming either would add a token with
  one use. Keyboard focus is checked on the running gallery instead.
- **Narrowed, T7:** the z-order is written down (README) rather than tokenised.
  Tailwind's `z-*` utilities do not read a theme namespace, so a token would
  need a custom utility per layer for five values.
- **Moved to a follow-up:** SelectMenu, FilterMenu and SectionForm (the rest of
  C10) and axe on the gallery (G5).
- **Fixed on the way:** a colour picker standing open from the start chose its
  direction from the scroll position, so in a longer gallery it opened upward
  over the section above. A panel opened by nobody now always opens down.
- **Not portable from Hikaru:** the action-budget test and the menu-width test
  exercised Hikaru's own bulk bar and assignee picker. They stay in Hikaru.

## Changed in v0.7.1

The rail's brand mark sits level with the page title (WavingPanel `docs/specs/v2.md`
section 5, amended and approved on SebiShepherd/WavingPanel#66). The rail
started 8px from the top, so the centre of its 32px mark was at 24px, while the
first line of a `PageHeader` title has its centre at 32.25px on a phone and
48.25px from `sm`. Both now read one variable: `--page-pad` in
`css/wavingui.css` (16px, 32px from `sm`) pads `Page` and starts the rail
(`--rail-top`), so the mark's centre is the padding plus 16px and the title's
the padding plus 16.25px. Measured in the gallery at 390x640 and 1280x720, light
and dark: mark 32 against title 32.25, and 48 against 48.25. Under a global bar
`AppFrame` sets `--rail-top` to 12px, which centres the mark on the 56px bar
(28 against 28; it was 24). The gallery checks both within 1px, and that five
destinations and two controls at the foot fit a 640px rail.

## Changed in v0.7.2

Three changes from WavingPanel, each with a gallery section and a check in
`e2e/gallery.spec.ts`.

**A running state for `Button` and `IconButton` (`busy`).** The sponsor asked
on 2026-12-15 and 2026-12-16 that every app show it, and WavingPanel
`docs/specs/v2.md` R1 (approved) describes it: while pausing runs, the button
shows a spinner in place of its glyph, takes no second click and stays
focusable. WavingPanel built it by hand in `web/src/screens/Sites.tsx` and
`Site.tsx` (a `LoaderCircle` with `animate-spin` as the child, `aria-disabled`,
a guard in `onClick`); `busy` replaces all three one to one, and the
product keeps its own polite live region with the words ("example.com wird
pausiert"), which the kit cannot know.

- `busy` sets `aria-busy="true"` and `aria-disabled="true"`, not `disabled`,
  and swallows the click (`preventDefault`, so a submit button does not
  submit). Primer, Button accessibility: "For loading buttons, don't remove
  them from the DOM or add `disabled` to avoid disrupting focus and keyboard
  navigation", and add `aria-disabled="true"` instead. Polaris, Button: "For
  async operations, use `loading` over `disabled` because `loading`
  communicates that an action is in progress." Primer, Loading: for 1 to 3 s
  "Use an indeterminate loading state", under 1 s "Don't show a loading
  state", which stays the product's call (it sets `busy`).
- Where the spinner goes. `IconButton`: in place of the glyph, at the glyph's
  size, in a box that is 36px either way. `Button` with a leading glyph: in
  the glyph's place, the label stays (Primer: "The spinner replaces the
  leading icon"). `Button` with words only: the spinner covers the words,
  which stay in the layout at zero opacity, so the width and the accessible
  name hold. A spinner before the words would widen the button by 24px, and
  Primer, Polaris ("replace the button content with a loading indicator") and
  Atlassian ("in place of the button label") do the same. Measured in the
  gallery, light and dark, at rest against running: 109 and 109px ("Add site"
  with a glyph), 120 and 120px ("Save changes", words only), 91 and 91px
  ("Pause", small); the live button keeps its width and its focus while it
  runs, and a second press during the run changes nothing.
- Reduced motion. The kit stops every animation under
  `prefers-reduced-motion: reduce`, which would freeze the spinner into a
  glyph that no longer says anything is running. The spinner (`.spin`) is the
  one exception: it turns once in 6 s instead of once in 1 s. Primer, Loading:
  loading animations "should not be disabled" for people who prefer reduced
  motion, only kept subtle; Chrome's spinner guidance slows its spinner to 6 s
  "rather than stopping it entirely, so the user still knows that the process
  is active". The gallery check reads 1 s and 6 s, both infinite.

**The rail's mark sits 12px from the top from `sm`.** v0.7.1 started the rail
at the page's padding at every width. On a laptop that put the mark 32px down
while it sits 12px from the rail's sides (56px rail, 32px mark), and the sponsor saw it
as too low. `--rail-top` is now `--page-pad` (16px) on a phone, where the mark
stays level with the page title, and 12px from 40rem, the same 12px `AppFrame`
sets under a global bar. Measured in the gallery, light and dark: at 390x640
the mark is 16px from the top, its centre at 32 against the title's 32.25; at
1280x720 it is 12px from the top and 11.5px from the left edge (12.5px to the
outer edge on the right, which carries the 1px border), centre at 28. The
check holds 12px within 0.5px and top against side within 1px.

**Toasts sit at the start from `sm`.** A toast pinned bottom right covered the
last row's status badge and action buttons, including the button just pressed,
which keeps the focus (WavingPanel#60, evaluator runs of packets 0016 and
0017), and the pause button's tooltip then lay on the toast. What the
references do:

- Carbon (Notification, usage): "Toast notifications slide in and out from the
  top right of the screen", and they "cover content on the screen so they
  should always be easily dismissed".
- Atlassian (Flag, usage): "Flags appear at the bottom left of the screen and
  overlay any content."
- Shopify (App Bridge Toast API, which replaces the deprecated Polaris toast):
  the toast "appears at the top of the interface in the web admin and at the
  bottom in the Shopify mobile app".
- Primer (Accessibility, Toasts) does not recommend toasts: "Since toasts
  'float' above the rest of the UI, there is a chance that they can obscure
  underlying content", naming the bottom corner, where "form submission
  buttons tend to also be placed".
- WCAG 2.2, Understanding 2.4.11 Focus Not Obscured (Minimum): a focused
  component must not be "entirely hidden due to author-created content";
  notifications that cover one fail, and "toasts that slide into an empty
  area of the page, without covering other content" avoid the problem.

No reference keeps a toast off content in general; each picks an edge. The
kit's lists decide which edge is free: a `Table` puts its status and its
actions at the end (`align: 'end'`), a `Row` its `trailing` status and its
actions, and the start holds the name, which the toast's message repeats.
So from 40rem the toast sits at the bottom start, past the 56px rail and the
page's padding (`calc(3.5rem + var(--page-pad))`, 88px), as Atlassian's flags
do. Top right (Carbon) would cover a `PageHeader`'s actions instead. Its
height stays 80px above the bottom, clear of the floating bar. On a phone no
edge is free; the toast stays centred there, and a finding there would be met
with `scroll-padding` (WCAG technique C43), not added before one exists. Still
one toast, `role="status"` with `aria-live="polite"`, six seconds, dismissible.
Measured in the gallery with the last row of a sites table scrolled level with
the toast: before, at 1280x720 the toast ran from x 955 to 1256 and covered
"Open" and "Pause" of that row; at 1024x720 from 699 to 1000 and covered the
"Fault" badge, "Open" and "Pause". After, it runs from 88 to 389 at both
widths, and the Status column starts at 796 and 640: nothing in the row is
covered.

Sources, all read 2026-12-16:

- Primer, Button: https://primer.style/product/components/button/
- Primer, Button accessibility: https://primer.style/product/components/button/accessibility
- Primer, Loading: https://primer.style/ui-patterns/loading/
- Primer, Toasts: https://primer.style/accessibility/toasts/
- Shopify Polaris, Button: https://shopify.dev/docs/api/app-home/polaris-web-components/actions/button
- Shopify, App Bridge Toast API: https://shopify.dev/docs/api/app-home/latest/apis/user-interface-and-interactions/toast-api
- Chrome for Developers, Loading spinner: https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/spinner
- Carbon, Notification usage: https://carbondesignsystem.com/components/notification/usage/
- Atlassian, Flag usage: https://atlassian.design/components/flag/usage
- W3C, Understanding SC 2.4.11 Focus Not Obscured (Minimum): https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html
- WavingPanel `docs/research/loading-states.md` (Atlassian button "in place of the button label", WCAG 4.1.3), sources read 2026-12-15

## Changed in v0.7.3

**Toasts sit at the top centre from `sm`, at the bottom on a phone.** The
sponsor rejected v0.7.2's bottom start ("unten links maximal unintuitiv") and
chose after seeing mockups of six placements: the bottom right covers the
status and the actions of the row the toast reports on (WavingPanel#60), the
bottom left reads as unintuitive, and the top centre sits over the page head,
whose title is at the start and whose actions are at the end, so nothing under
it is clickable. Carbon's toasts and Shopify's web admin toast are at the top
as well (sources under v0.7.2).

From 40rem the toast is centred over the content area right of the 56px rail
(`left: 3.5rem`, not the whole window) and 16px from the top. Below 40rem it
stays at the bottom, 80px up so the floating bar is clear, and spans the page
less its 16px padding on each side. Still one toast, `role="status"` with
`aria-live="polite"`, six seconds, the undo drain line, dismissible. Under
`AppFrame` with a global bar the toast lies over that bar; no consumer runs one
with toasts yet, and a finding there would move it below the bar.

Measured in the gallery, light and dark, with the "Limits" page head scrolled
to where a `Page` puts it (32px from the top): at 1280x720 the toast runs from
x 517.5 to 818.5, centre 668 against the content area's 668, y 16 to 77, and
"New limit" sits at x 1038 to 1132; at 1024x720 from 389.5 to 690.5, centre 540
against 540, and "New limit" at 882 to 976. At 390x640 it runs from x 16 to
374 (358 = 390 less 2x16), y 499 to 560, and a viewport floating bar (50px
tall, 12px off the bottom) starts at 578. The check in `e2e/gallery.spec.ts`
holds the centre within 1px and the top within 24px, requires no overlap with
the page head's action, and on a phone the width, the side inset and a bottom
edge above the bar.

## Changed in v0.7.4

*Correction, 2026-12-29:* of this section the position and the time hold. The
surface was taken back in v0.9.1.

**Toasts sit at the bottom centre at every width, on the inverse surface, and
only a toast with nothing to lose leaves on its own.** The sponsor decided the
position for every app on 2026-12-18, after v0.7.3's top centre: the top of the
screen is where the work happens, in this layout and in the ones to come. The
placement research (WavingPanel session, 26 sources read 2026-12-18) found no
majority on the desktop (top centre 4, top right 3, bottom centre 2, bottom left
2, bottom right 1, no toast 3) and bottom above the navigation on a phone
wherever a system says anything; nothing is measured, so the decision is his.

- **Where.** From `sm` centred over the content area right of the 56px rail; on
  a phone the width of the page less its 16px padding. At every width 80px up,
  so a floating bar, which is bottom centred too, stays clear.
- **Surface.** The inverse fill (`bg-fg`, `text-bg`), as Material's snackbar
  (https://m1.material.io/components/snackbars-toasts.html, "Default background
  fill: #323232"): on the page's own colour a toast read as part of the page and
  was missed (Hikaru #896). An error adds a danger edge, not a red fill, which
  loses contrast in dark.
- **How long.** A toast with nothing to lose leaves after six seconds, counted
  down on screen and held while the pointer rests on it, then fades through the
  existing exit. A toast with an undo or an action stays until it is closed,
  unless the caller passes `actionElsewhere` because the same is on the page: a
  way back that disappears after six seconds is a time limit in the sense of
  WCAG 2.2.1 (https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html),
  and Material 3, Carbon and Fluent keep action toasts open. `tone: 'error'`
  stays until closed and is announced as an alert: "Never set error flags to
  auto dismiss" (https://atlassian.design/components/flag/examples).

Checked in `e2e/gallery.spec.ts`: at 1280 and 1024 the toast is centred over the
content area within 1px and ends at least 80px above the bottom; at 390 it spans
358px from x 16 above a viewport floating bar; a toast with an undo is still
there after seven seconds, one with nothing to lose shows its countdown and is
gone within nine, an error is still there after seven.

Sources, read 2026-12-18 unless noted: the placement research named above;
Material 3 Snackbar https://m3.material.io/components/snackbar/guidelines;
Carbon https://carbondesignsystem.com/components/notification/usage/; Fluent 2
https://fluent2.microsoft.design/components/web/react/core/toast/usage;
Atlassian Flag https://atlassian.design/components/flag/usage; WCAG 2.2.1 as
above; Sonner's pause on hover
(https://raw.githubusercontent.com/emilkowalski/sonner/main/src/index.tsx).

## Changed in v0.7.5

**Overlays leave without a cut in WebKitGTK, and a split button option can be
the one that undoes the control.** The four commits of wavingui#6, which
KnowYourLimit 0.4.3 ran on as commit `cf148b2` and which the sponsor accepted
there (the dialog flash is gone), brought onto main by spec 0008, step 1.

- **Exit on `animationend`.** `usePresence` no longer unmounts on a 200 ms
  timer beside a 200 ms exit. The dialog and the toast end themselves on their
  own `animationend`, stay mounted one overlay duration longer for WebKitGTK's
  compositor, which paints up to about 150 ms behind the page's clock, and a one
  second timer catches an exit that never reports its end (wavingui#4).
- **Exit curve.** `pop-out` and `scrim-out` use the ease-out curve of the
  entrance; `--ease-in-soft` is gone.
- **Danger option.** `SplitButtonOption` takes `tone: 'danger'` and `icon`: the
  option is drawn below a rule, in the danger colour, with its icon in place of
  the tick.

The toast keeps v0.7.4's placement, surface and timing; only its exit now ends
on `animationend`. Checked by the unit spec of `Dialog` (the dialog is still
there when its exit ends and gone one overlay duration later) and the gallery
e2e, unchanged.

## Changed in v0.8.1

**On a phone a toast keeps clear of the frame's rail.** v0.7.4 placed the toast
over the content area right of the 56px rail from `sm`, and at the full width
less the page padding on a phone, with no rule for a layout that keeps its rail
on a phone. WavingPanel does (package 0021, run mxt7emzt): at 390 the toast lay
over the rail's two bottom icons, colour scheme and sign out (wavingui#40).

The sponsor's placement of 2026-12-18 stays: bottom centre over the content
area, the content area's full width less its padding on a phone, 80px up above
a floating bar. What changes is what counts as the content area on a phone:
inside an `AppFrame` with a rail it starts past the rail, as it already does
from `sm`. `AppFrame` marks itself with `data-app-rail` when it has a rail, and
the toast's layer takes `left: 56px` while that mark is on the page
(`:root:has([data-app-rail])`). A page without a frame rail, such as the
gallery itself, is unchanged.

Measured in the gallery's frame sample (`?frame`: an `AppFrame` with four
destinations, the theme toggle and sign out at the foot, no global bar):

- 390x640, before: the toast ran from x 16 to 374, y 512 to 560, over the rail
  (x 0 to 56) and over the theme toggle (x 9.5 to 45.5, y 552 to 588).
- 390x640, after: x 72 to 374 (302 wide, 16px past the rail, 16px from the
  right edge), y 512 to 560; the theme toggle and sign out (y 596 to 632) are
  clear.
- 1280x720 and 1024x720, unchanged: x 518.5 to 817.5 and 390.5 to 689.5, both
  centred over the content area within 1px, bottom at y 640.
- 390x640 without a frame rail (the gallery page): x 16 to 374, as in v0.7.4.

Checked in `e2e/gallery.spec.ts`: at 390 beside a rail the toast starts 16px
past the rail, ends 16px from the edge, sits 80px up and overlaps neither icon
at the rail's foot; at 1280 and 1024 beside a rail it is centred over the
content area within 1px; v0.7.4's checks on the gallery page still hold.

## Changed in v0.8.2

**A toast message never runs under its button.** The sponsor found it on his
phone on 2026-12-20 (Fairphone 6, standard font size, WavingPanel live): the
message "workshops.sunny.example pausiert." ran under "Rückgängig", because a
long word without a break opportunity overflows the message's `min-w-0` span.

The sponsor's decision of 2026-12-20:

- The layout stays side by side at every width: the message, then Undo or the
  action, then close. No stacking, no centring.
- The message never overlaps the button. A word that does not fit breaks only
  at sensible places: after `.`, `-` or `/` inside a long token, and a host name
  only before its last two labels, so the domain stays together
  (`workshops.` above "sunny.example pausiert."). This is the rule the sponsor
  approved for long addresses in WavingPanel (spec v2 section 5, "Lange
  Adressen"). Only a token with no such place breaks anywhere, as the last
  resort: `overflow-wrap: break-word`, not `anywhere`, so an ordinary word is
  never split while a break opportunity exists.
- Products do not put an address into a toast where the row or page already
  shows it. WavingPanel's pause and resume toasts become "Webseite pausiert."
  and "Webseite fortgesetzt."; its own live region keeps naming the host.

How: `Toast` renders its message through `softBreaks`, which inserts `<wbr>`
after each dot of a host name before its domain and sets the domain, with the
punctuation that follows it, in an inline block that moves to the next line
whole. Another token of 20 characters or more gets `<wbr>` after each `.`, `-`
and `/` inside it; a shorter one gets none, because a break opportunity inside
"3.5" would be taken before the space ahead of it. The message span carries
`overflow-wrap: break-word`. Like WavingPanel, the last two labels count as
the domain; a two part ending such as `co.uk` would need a list.

Measured in the gallery's frame sample (`?frame`, 390x640 beside the rail,
three new triggers), right edge of the message's glyphs against the left edge
of Undo:

- Before, "workshops.sunny.example pausiert.": glyphs to x 255 against Undo
  from x 252 at 100%; to x 298 against x 232 at a root font of 115%.
- After, at 100% (toast 302 wide): `workshops.` / `sunny.example` /
  "pausiert." with glyphs to x 183; `greenhouses-calendar.` / `sunny.example` /
  "pausiert." to x 228; the German sentence in five lines broken at spaces, to
  x 233. Undo starts at x 252.
- After, at 115% (toast 289 wide, the rail and padding being rem):
  `workshops.` / `sunny.example` / "pausiert." to x 213; `greenhouses-` /
  `calendar.` / `sunny.example` / "pausiert." to x 213; the sentence in seven
  lines broken at spaces, to x 211. Undo starts at x 232.

Checked in `e2e/gallery.spec.ts` for the three messages at 100% and 115%: the
message box and its glyphs end left of Undo, every line ends at a space or
after `.`, `-` or `/`, and `sunny.example` stands on one line. `softBreaks`
has a unit test in `src/Toast.spec.tsx`.

## Changed in v0.9.0

**The parts of a file manager: `Breadcrumb`, `FileList`, `UploadButton`,
`FileDrop`, `UploadList`.** WavingPanel `docs/specs/v2.md` (approved) N1 asks
for a folder list with a breadcrumb, per file download, rename, delete and
edit, folders and files to create, and several files to upload; its Bauplan
row "AP10 Dateimanager" names "Dateiliste, Brotkrumen und Hochladen in
`wavingui`" as the condition, and section 5 lists them as missing from the kit
(wavingui#29). They come before AP10, so the package uses them instead of
building them. Nothing in them knows WavingPanel: no paths, no API, no
limits, no words beyond the kit's `Labels`.

What Hikaru already does and the kit lifts (Hikaru `apps/web/src`, main at
6b3d52d, read 2026-12-20): `ProfileSection.tsx` and `ConversationPane.tsx`
choose files through a button that opens a hidden `<input type="file">`, clear
the input after each choice ("Cleared, so choosing the same file twice still
fires a change") and show a failure as a red line with `role="alert"`; the
checks are the server's ("the browser is a convenience, never the control").
`UploadButton` is that, on the kit's `Button` with `busy`. Hikaru has no
breadcrumb, no file list, no drop target and no upload progress, so those
follow the references below and the kit's own rules.

- **`Breadcrumb`** (`label`, `items` of `{ label, href }`, the last one the
  current level). WAI-ARIA APG, Breadcrumb: "A breadcrumb trail consists of a
  list of links to the parent pages of the current page in hierarchical
  order", "contained within a navigation landmark region", "labelled via
  aria-label or aria-labelledby", and "If the element representing the
  current page is not a link, aria-current is optional"; the kit sets it
  anyway. The current level is text, not a link (NN/g: "The last breadcrumb
  (denoting the current page) should not be a link", "You should never have a
  link that does nothing"), set apart by weight. Separator: a chevron hidden
  from assistive technology (NN/g recommends "the “>” character"). On a
  phone: GOV.UK can "only show the first and last items on mobile devices",
  and NN/g advises "Consider Shortening the Breadcrumb Trail to Include Only
  the Last Level(s)" there and "On desktop ... always show the full trail".
  So in a container below 32rem a trail of more than three levels shows the
  first, an ellipsis, the parent and the current level; the folded levels
  are out of the accessibility tree as well, as in GOV.UK. `Erfindung:` the
  parent stays beside the first, because in a file tree the step up is the
  one taken most; GOV.UK ends its trail at the parent and does not show the
  current page, a file manager has no other place naming the open folder. A
  wide trail that does not fit wraps; NN/g's guideline 9 is "Don’t Use
  Breadcrumbs that Wrap to Multiple Lines", but on a laptop it also says to
  show the full trail, and a deep folder (17 levels) does not fit 1280px on one line. Names break only
  at sensible places through `softBreaks` (v0.8.2).
- **`FileList`** (`label`, `entries` of `{ key, name, kind, href?, size?,
  modified?, actions? }`, `loading`, `error`, `empty`; since v0.12.0 also a
  selection, specification 0011). A list, not a
  `Table`: a table scrolls sideways on a phone, and WavingPanel's rows must
  fit 390px with their actions (v2 R1 "ohne seitliches Scrollen"). From a
  container of 42rem the entries line up in columns, kind, name, size, date
  and actions, one grid with a subgrid per row so a long name or a missing
  size moves no column. Below it a row is v2 R1's phone row (variant A,
  sponsor 2026-12-14 and 2026-12-15): kind and name on the first line, size
  and date under the name, the actions under those, left aligned and indented
  on the name. The kind is a `KindTile` (folder or file glyph, named by
  `Labels.folder` and `Labels.file`), the tint telling it apart from the
  actions beside it (spec 0007). Size and date carry `Labels.size` and
  `Labels.modified` for a screen reader and stand apart by space, not by a
  middle dot (v2 section 5: NVDA does not read the middle dot by default and
  the values run together). The name is a link where `href` is given (a folder opens,
  a file may open or download) and breaks through `softBreaks`: Carbon's file
  uploader truncates with "an ellipsis (…)" and a tooltip; the kit does not,
  because the sponsor's rule for long names is never cut, never broken mid
  word (v2 section 5, "Lange Adressen"; v0.8.2). The product sorts, formats
  the size and the date in its language and brings the actions as
  `IconButton`s named after the entry; the gallery shows the order edit,
  download, rename, delete, those that never apply to a folder hidden, not
  greyed (v2 R1, SAP: "Hide it instead"). Loading, error and empty replace the
  list as in `Table` (spec 0002, TB6): skeleton rows after 300ms, the error
  with `role="alert"`, the empty folder in the product's words, where an
  upload button fits.
- **`UploadButton`** (`onFiles`, `multiple`, `accept`, `busy`, `variant`,
  `size`). The keyboard and speech path to uploading. Carbon: "The file
  uploader button or drop zone can be activated by pressing Space or Enter",
  and after the dialog closes focus returns to the element that opened it,
  which a native picker opened from a button does. `accept` is a hint to the
  picker, not a check (OWASP, File Upload Cheat Sheet, as quoted in WavingPanel
  `docs/research/git-names-delete-files.md` section 8: "Validate the file type,
  don't trust the Content-Type header").
- **`FileDrop`** (`onFiles`, `hint`). Makes an area, usually the file list,
  take dropped files; drags that carry no files are ignored. Carbon: drag and
  drop uploaders "directly upload files by dragging and dropping them into a
  drop zone area", and while files are over it the zone's border "changes in
  color and thickness". The kit draws a dashed accent frame with the
  product's `hint` over the area while files are over it. `Erfindung:` no
  drop zone visible at rest. GOV.UK made its drop zone "visible at all times"
  in its file upload component; a file manager's drop target is the whole
  folder, as in FileGator, which HestiaCP ships (WavingPanel research Q15:
  "Chunked Upload mit Drag and Drop"), and the always visible way is the
  `UploadButton` beside it. Drop is for a pointer only; GOV.UK notes that
  "Users of Dragon, a speech recognition tool, cannot activate their browser’s
  native file inputs" in its old component, so the button stays a real
  `<button>`.
- **`UploadList`** (`label`, `items` of `{ key, name, state, progress?,
  error?, action? }`). One line per file. Carbon: a file being uploaded "has three distinct
  states": loading, success and uploaded; and
  "When a specific file cannot be uploaded successfully it will show an
  error state"; the kit has uploading, done and error. Uploading shows the
  kit's spinner (`.spin`, v0.7.2, slowed not stopped under reduced motion)
  and, when the product knows the share, a native `<progress>` named after
  the file (MDN: implicit role `progressbar`, "In most cases you should
  provide an accessible label when using `<progress>`"); without a share the
  bar is left out of sight and stays in the accessibility tree without a
  value, which MDN calls indeterminate, "an activity is ongoing with no
  indication of how long it is expected to take". Done is a tick with
  `Labels.uploaded` for a screen reader. Error is the product's reason in
  red with `role="alert"`, as in Hikaru; GOV.UK's wording shows the register
  ("The selected file must be smaller than 2MB"). One `action` per line for
  retry or remove (Carbon: "To remove an uploaded file, click the “x” (or
  delete) icon"). The product announces the batch's result in its own live
  region, as it does for every running action (v0.7.2).

New `Labels`: `folder`, `file`, `size`, `modified`, `uploaded`. A product in
German sets them once in its `LabelsProvider`.

Gallery: section "Files" with two very long names (141 and 82 characters) and a
folder 16 levels deep, at the section's
width and at 358px, an empty folder with an upload button, loading, error,
60 entries, uploads in every state, the upload button at rest and running.
Checked in `e2e/files.spec.ts` at 390, 1024 and 1280, light and dark: no
sideways scroll; every name ends inside its row; at 390 the date and the
actions sit under the name, at 1024 and 1280 the delete button ends and the
date starts at one x in every row; the 141 character name breaks only after a
dot or a hyphen; the deep trail folds to two links at 390 and shows all 16 at
1024 and 1280. Also: the upload button opens the picker from the keyboard,
hands over the files, runs with focus kept; a drop of files shows the frame
and arrives; an upload line exposes its progress value and its errors as
alerts. Unit tests in `src/Files.spec.tsx`.

Sources, read 2026-12-20 unless noted:

- W3C WAI-ARIA APG, Breadcrumb Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/
- GOV.UK Design System, Breadcrumbs: https://design-system.service.gov.uk/components/breadcrumbs/
- Nielsen Norman Group, Breadcrumbs: 11 Design Guidelines for Desktop and Mobile: https://www.nngroup.com/articles/breadcrumbs/
- Carbon Design System, File uploader usage: https://carbondesignsystem.com/components/file-uploader/usage/
- GOV.UK Design System, File upload: https://design-system.service.gov.uk/components/file-upload/
- MDN, `<progress>`: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/progress
- WavingPanel `docs/specs/v2.md` N1, D1, R1, section 5 and section 7 (approved), and `docs/research/git-names-delete-files.md` sections 7 and 8 and `docs/research/references.md` (FileGator, Coolify, OWASP; sources read 2026-12-05 and 2026-12-07)
- Hikaru `apps/web/src/app/settings/platform/ProfileSection.tsx` and `apps/web/src/app/support/ConversationPane.tsx`, main at 6b3d52d

## Changed in v0.9.1

**The toast is back on the page's own surface: light on light, dark on dark.**
The sponsor decided on 2026-12-20, after seeing mockups of three variants (the
inverse surface of v0.7.4, a midway with stronger contrast, and the surface of
v0.7.3), for v0.7.3's surface, "Fläche wie die Seite". His reason is
readability: the inverse surface is not right to him, and the midway's
stronger contrast made the text harder to read.

Where the inverse surface came from: v0.7.4 recorded that on the page's own
colour a toast "read as part of the page and was missed (Hikaru #896)". That
reason was the Hikaru session's reading of his acceptance remark on Hikaru
#780 (2026-10-30), "Gleicher Grauton wie der Hintergrund", which was about
Hikaru's own toast, not the kit's. The kit's toast already had a border, the
overlay surface and the bar shadow.

- **Surface.** As in v0.7.3: `border border-border bg-overlay` with
  `shadow-bar`, the message in `text-fg`, Undo or the action in `text-accent`
  with `hover:bg-accent-wash`, the close button in `text-subtle` turning
  `text-fg` under the pointer. The countdown line stays `bg-current` at 60%,
  so it is the text colour.
- **Error.** Keeps its danger edge, now `border-l-4 border-l-danger` on the
  bordered surface.
- **Unchanged.** Bottom centre including beside the phone rail (v0.7.4,
  v0.8.1), the countdown held under the pointer, the fade in and out, which
  toasts stay, `softBreaks` (v0.8.2), and no overlap with the button.

Measured in the gallery's samples at 1280x720, WCAG 2.x contrast of computed
colours (AA: 4.5:1 for text, 3:1 for non-text under 1.4.11):

| Pair | Light | Dark |
| --- | --- | --- |
| Message on the toast | 17.43:1 | 13.63:1 |
| Undo and action on the toast | 5.56:1 | 5.83:1 |
| Undo under the pointer, on `accent-wash` | 4.87:1 | 5.80:1 |
| Close icon on the toast | 5.12:1 | 4.51:1 |
| Error message on the toast | 17.43:1 | 13.63:1 |
| Error edge on the page | 5.21:1 | 7.79:1 |
| Error edge on the toast | 5.44:1 | 6.47:1 |

Checked in `e2e/gallery.spec.ts` ("a toast on the page surface reads"), in
both themes, with the thresholds above. Baselines re-rendered.

Sources: the sponsor's decision of 2026-12-20; Hikaru #780 comment of
2026-10-30 and Hikaru #896; WCAG 2.2 1.4.3 Contrast (Minimum)
https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html and 1.4.11
Non-text Contrast
https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html, read
2026-12-20.

## Changed in v0.9.2

**A status tile names its causes in whole lines.** WavingPanel's start page
shows six areas as tiles, each with its state and, when something is wrong,
what is wrong in plain words. The sponsor decided this on 2026-12-20 and
2026-12-21 after mockups of the update tile: the problems stand on the tile as
lines, at most two, then a line "und N weitere", and the whole tile leads to a
detail page. A description cut at two lines with an ellipsis lost the cause on
a phone, where one host name already fills a line.

- **`lines`.** `Tile` takes `lines: ReactNode[]` in place of `description`.
  Each line is its own block and wraps whole, nothing is clamped. At most two
  show; past two, a third line counts the rest, worded by `labels.moreLines`
  (English "and 2 more", a product sets its own, for example
  `(n) => \`und ${n} weitere\``). The count line takes the state colour like
  the lines: warning and danger colour them, success keeps them muted.
- **Meta at the bottom.** The text column is a flex column and the meta line
  carries `mt-auto`, so in a grid row whose tiles stretch to one height the
  meta lines share a bottom. In the compact phone row the column is as tall as
  its text and nothing changes.
- **Unchanged.** The tile is one link named by its title with the stretched
  `::after`, nothing inside is interactive, the state sits in the icon
  square's colour and in the caller's glyph, and `description` still clamps
  at two lines for help centre tiles and search hits.

Why two and a count, not every line: NN/g on dashboards, "communicating
critical information" with "a minimum of interaction", and on progressive
disclosure, the most important first and the rest "upon request" on a
secondary screen, which is the detail page the tile links to. The limit of
two is the sponsor's call from the mockup, not a measured number.

Checked in `src/Tile.spec.tsx` (two lines, the count in the product's words,
one link, meta `mt-auto`) and in `e2e/gallery.spec.ts` ("status tiles with
cause lines") at 390 and 1280, light and dark: two lines and the count show,
the count has the lines' colour, the danger line on the card clears 4.5:1, no
line is clamped, the long line wraps on a phone, and at 1280 the three tiles
are one height with their meta lines on one bottom. The gallery shows 1, 2
and 4 lines. Baselines re-rendered.

Sources: the sponsor's decisions of 2026-12-20 and 2026-12-21 on the
WavingPanel update tile (mockups v2); NN/g, Dashboards
https://www.nngroup.com/articles/dashboards-preattentive/ and Progressive
Disclosure https://www.nngroup.com/articles/progressive-disclosure/; Carbon,
Tile usage, clickable tile https://carbondesignsystem.com/components/tile/usage/,
all read 2026-12-20.

## Changed in v0.9.3

**A tile without a page.** WavingPanel's start page has six status areas;
two have a page to lead to, four do not yet. The sponsor decided (WavingPanel
spec v2 U0, 2026-12-21) that those four stay tiles in the same look without a
link, because a link to nothing is worse than none. The kit demanded `href`.

- **`href` is optional.** Without it the title is plain text in the same size
  and weight, the stretched `::after` link is gone, and so are the hover lift
  and the focus ring: nothing on the tile can be pressed, so nothing suggests
  it can. Icon square, state colour, `lines` and meta are unchanged.
- **Unchanged with `href`.** One link named by the title, the whole tile its
  target.

Why no lift: a raised shadow on hover is the affordance of a clickable card
(Carbon separates a read only tile from a clickable one,
https://carbondesignsystem.com/components/tile/usage/, read 2026-12-20); a
card that lifts but goes nowhere promises an action it does not have.

Checked in `src/Tile.spec.tsx` (no link, no hover or focus classes, nothing
focusable) and `e2e/gallery.spec.ts` ("status tile without href": no link,
nothing focusable, same background, radius and padding as a linked tile).

## Changed in v0.9.4

**A dialog taller than the screen scrolls its body; title and footer stay in
view.** Until v0.9.3 the whole panel scrolled once it reached
`100dvh - 2rem`, title and footer included, so on a phone a long result put
the only way out below the fold (WavingPanel #72, the delete result at 390
px, comment of 2026-12-21).

- **Layout.** The panel is a column. The title row and the footer do not
  shrink; the body between them takes what is left and scrolls
  (`overflow-y-auto`, `min-h-0`). A leading icon stays beside the title.
- **More below.** While the body has more below its edge, its end fades out
  over 2rem (`mask-image`), and the fade goes once the end is reached. Carbon
  asks overflowing modal content to show that it continues. Since packet 0008 the
  upper end fades as well once the body is scrolled.
- **Focus ring.** The body keeps a 4px inset, so a focused field's 3px ring is
  not cut at the scroll edge.
- **Unchanged.** Width, motion and focus handling. `ConfirmDialog` uses
  `Dialog` and gets the same behaviour.

Checked in `e2e/gallery.spec.ts` ("a dialog taller than a phone scrolls its
body and keeps title and footer in view") at 390x640: the panel fits the
viewport, title and Close are in view, the last step is not until the body is
scrolled, the fade is on before and off after. The gallery has a "Show every
step" sample. Baselines re-rendered.

Sources: WavingPanel #72 finding of 2026-12-21; Carbon Design System, Modal
usage, "Overflow content"
https://carbondesignsystem.com/components/modal/usage/ and WAI-ARIA APG,
Dialog (Modal) pattern
https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/, read 2026-12-21.

## Changed in v0.9.5

**The kind tile of a `FileList` stands clear of the name in columns too.** From
a container of 42rem the first column was a fixed `2rem` and each row a subgrid
with `px-4`. A subgrid's padding is taken out of the edge tracks it spans, and a
fixed track does not grow for it, so the 32px tile had 18px and its right edge
lay 2px behind the start of the name. The sponsor saw it in WavingPanel's file
manager on a laptop, 2026-12-27.

- **The first column is `auto`.** It grows to the tile plus the row's padding.
  The name starts 12px after the tile at every width, as on a phone and in the
  loading rows.
- **Unchanged.** The phone row, the loading rows (a flex row, no subgrid), the
  size, date and action columns. `FileList` is the kit's only subgrid.

Checked in `e2e/files.spec.ts` ("the kind tile stands 12px before the name") in
lists 358, 700 and 1000px wide: 12, -2 and -2px before, 12px in all three after.
Baselines re-rendered.

Source: CSS Grid Layout Module Level 2, section Subgrids: "If the subgrid has
margins/borders/padding, the size of those margins/borders/padding also
influences sizing", which only a track sized by its content can follow
(https://www.w3.org/TR/css-grid-2/#subgrids, read 2026-12-27).
