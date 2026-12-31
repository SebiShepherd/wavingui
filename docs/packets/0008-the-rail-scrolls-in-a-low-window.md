# Packet 0008: the rail scrolls in a low window

- Status: **awaiting acceptance**
- Started: 2026-12-30T12:55:00+01:00
- Issue: n/a, WavingPanel needs it before it gets a seventh destination
- Appetite: **sitting**

## Brief

- Objective: on a phone held sideways every destination of the rail can be
  reached, and the controls at its foot stay in view; a scrolling box shows at each
  end whether more waits there
- Output: `src/shell.tsx`, `src/scroll.ts` (the fade `Dialog` already has, now
  shared and at both ends), a sample in the gallery, a browser test
- Tools: the browser tests and the drawn examples
- Boundaries: where all destinations fit, nothing changes by a pixel. No new
  prop: a rail that does not fit has no other use. `Dialog` changes only once its body
  is scrolled
- Sources: <https://raw.githubusercontent.com/flutter/flutter/master/packages/flutter/lib/src/material/navigation_rail.dart>; <https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html>; <https://carbondesignsystem.com/components/modal/usage/>; <https://base-ui.com/react/components/scroll-area.md>

## What the sponsor said, 2026-12-31

On the first version, which faded only the lower end: with the last destination active
the topmost sign was cut off hard. So each end fades now, and `Dialog`, which had the
same cut under its title, gets it from the same place.

## Reference

- Flutter's Material navigation rail: "Whether the main group of items should be
  scrollable when vertical space is limited"; what stands at its end does not
  scroll with it
  (<https://raw.githubusercontent.com/flutter/flutter/master/packages/flutter/lib/src/material/navigation_rail.dart>, read 2026-12-30)
- WCAG 2.2, Focus Not Obscured: content scrolls "to always display the item with
  keyboard focus using scroll padding". An entry reached by Tab stands clear of
  the fade
  (<https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html>, read 2026-12-30)

- Base UI, scroll area, "Gradient scroll fade": a mask over both ends, each as long as
  what is hidden there and 40px at most, which "gradually increases the fade as the
  user scrolls away from the edges". Taken with 32px, the length `Dialog` had
  (<https://base-ui.com/react/components/scroll-area.md>, read 2026-12-31)
- HeroUI, scroll shadow: the same three cases, top, bottom and both
  (<https://raw.githubusercontent.com/heroui-inc/heroui/main/packages/core/theme/src/components/scroll-shadow.ts>, read 2026-12-31)
- **Deviation from Carbon**, the source of the lower fade: its modal fades the lower end
  alone
  (<https://raw.githubusercontent.com/carbon-design-system/carbon/main/packages/styles/scss/components/modal/_modal.scss>, read 2026-12-31).
  A dialog begins with its title, so the reader has seen the beginning. A rail comes up
  scrolled to its active destination, and then nothing else says that more stands above

## Measured, before and after

A rail of seven destinations and two controls at its foot, 352px tall.

| Where | Before | After |
| --- | --- | --- |
| end of the foot, from the top of the rail | 448px, 98px below its end | 342px, inside |
| destinations shown whole | all seven, over the foot's place | four, the others by scrolling |
| active destination, the last of seven | shown | shown, scrolled there by the rail |

The fades, upper and lower:

| Box | At the start | In between | At the end |
| --- | --- | --- | --- |
| rail | 0 and 32px | 32 and 32px | 32 and 0px |
| body of a long dialog | 0 and 32px | 32 and 32px | 32 and 0px |

Seen in the pictures of the scrolled dialog and repaired with it: in a parent with
`space-y-*` the scrim ended 16px above the lower edge of the window. It covers the
window now.

The active destination and whatever Tab reaches, down and up again, stand clear of both.

## Done when

- [x] gate: check-packet-done
- [x] test: npm run check
- [x] test: npm run e2e
- [ ] human: as sponsor, on `gallery`, section "Rail in a low window" on a phone held sideways, scrolls the rail to its last entry and reads the section's text
