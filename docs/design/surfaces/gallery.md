# Surface: gallery

The page that shows every component in every state. What it is for and what it
takes from Storybook stands in [`../../rules/gallery.md`](../../rules/gallery.md);
this file holds what the framework's checks read about this kit's own gallery.

## Frames

Each section, and each menu, dialog and toast that opens, is photographed at
both, in the light and in the dark theme (`e2e/draw-examples.mjs`), and a pull
request shows the changed ones before and after.

- **390x844**: a phone, with touch and no hover, because some states show only
  there; the sponsor reads pull requests on one
- **1280x720**: the desktop the component sheet is approved at

GitLab asks authors for "Before and After screenshots (or videos) of your
changes in the description" and to check "all breakpoints (even if larger
viewports are prioritized)"
(<https://docs.gitlab.com/development/contributing/design>, read 2026-12-27).
Taken: both. Before and after are drawn in one run on one machine, because "browser
rendering can vary based on the host OS, version, settings, hardware"
(<https://playwright.dev/docs/test-snapshots>, read 2026-12-27).

## States

- **Files, several selected** (packet 0005): two of eight entries, one of them
  without a box, so a picture shows the washed rows, the box over all half
  filled, the actions of the rows switched off at their place, and the bar with
  its words on a wide page and with icons alone on a phone. Taken from Nextcloud
  Files: a box per entry that is always there, shift for a range, Escape puts it
  down
  (<https://raw.githubusercontent.com/nextcloud/server/master/apps/files/src/components/FileEntry/FileEntryCheckbox.vue>,
  read 2026-12-29). Not taken: a box that only shows on hover, which a phone does
  not have. The behaviour stands in
  [`../../specs/0011-file-selection.md`](../../specs/0011-file-selection.md).
- **Sites in rows on a phone, a notice with a button, the description of a page and
  of a card** (packet 0006): nothing new to see, each stands a few pixels better.
  `e2e/alignment.spec.ts` holds the distances.
- **A notice in a side column, and one with long labels** (packet 0007): the buttons
  stand under the words where the box is narrow, whatever the window, and beside
  them they take half of the box at most, on one middle with the words. These use the
  width of the box. Before and after, with one to four lines:
  `../mockups/0007-notices-*.png`.
- **The secondary button** (packet 0007): the ink of the text and a frame one step
  stronger, so it is not taken for a disabled one.
- **Every other light button** (packet 0009): the verbs of the action bar, "No colour" in
  the colour picker and the gallery's own buttons have the same look, taken from
  `Button`. A disabled verb takes the same grey fill. Before, each was drawn by hand.
  Before and after: `../mockups/0009-light-buttons-before-after.png`.
- **Rail in a low window** (packet 0008): a rail of 352px with seven destinations,
  three times, with the first, the fifth and the last one active, so a picture shows
  the fade at the lower end, at both ends and at the upper end, the controls at the foot
  in their place, and the active destination in view. Taken from Flutter's navigation
  rail: the destinations scroll, what stands at the end does not
  (<https://raw.githubusercontent.com/flutter/flutter/master/packages/flutter/lib/src/material/navigation_rail.dart>,
  read 2026-12-30). Not taken: its scrolling as an option, since a rail that does
  not fit has no other use.
- **A long dialog, scrolled** (packet 0008): halfway through its body, so both ends
  fade, under the title and over the footer. Taken from Base UI's scroll area
  (<https://base-ui.com/react/components/scroll-area.md>, read 2026-12-31).

## Lists

None of its own. The samples have a fixed length, written in `gallery/`.

## Data shown

Invented samples only: this repository is public, and so are the pictures.

## Waiting states

None: the page asks no server.

## Text

Read by whoever builds a product with the kit, looking for a component and its
states. The page has no error of its own and deletes nothing.

- **The title of a section and the note under it:** which component this is, and what
  decides how it looks. Next the reader copies its use from `gallery/`.
- **The words inside a sample:** made up, in English, long enough to wrap where a
  product's words would, such as "The service has not answered for five minutes. What
  is shown may be out of date, and changes are not saved until it is back."
- **The kit's own words,** such as "Select all" and "Deselect all": from `Labels`,
  which a product replaces with those of its language.
