# Surface: gallery

The page that shows every component in every state. What it is for and what it
takes from Storybook stands in [`../../rules/gallery.md`](../../rules/gallery.md);
this file holds what the framework's checks read about this kit's own gallery.

## Frames

Each section is photographed at both, in the light theme
(`e2e/states.spec.ts`), and a pull request shows the changed ones before and
after.

- **390x844**: a phone, with touch and no hover, because some states show only
  there; the sponsor reads pull requests on one
- **1280x720**: the desktop the component sheet is approved at

GitLab asks authors for "Before and After screenshots (or videos) of your
changes in the description" and to check "all breakpoints (even if larger
viewports are prioritized)"
(<https://docs.gitlab.com/development/contributing/design>, read 2026-12-27).
Taken: both. The baselines are rendered on one machine, because "browser
rendering can vary based on the host OS, version, settings, hardware"
(<https://playwright.dev/docs/test-snapshots>, read 2026-12-27).

## Lists

None of its own. The samples have a fixed length, written in `gallery/`.

## Data shown

Invented samples only: this repository is public, and so are the pictures.

## Waiting states

None: the page asks no server.
