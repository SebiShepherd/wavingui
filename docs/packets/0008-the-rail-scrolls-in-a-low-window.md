# Packet 0008: the rail scrolls in a low window

- Status: **in progress**
- Started: 2026-12-30T12:55:00+01:00
- Issue: n/a, WavingPanel needs it before it gets a seventh destination
- Appetite: **sitting**

## Brief

- Objective: on a phone held sideways every destination of the rail can be
  reached, and the controls at its foot stay in view
- Output: `src/shell.tsx`, `src/scroll.ts` (the fade `Dialog` already has, now
  shared), a sample in the gallery, a browser test
- Tools: the browser tests and the drawn examples
- Boundaries: where all destinations fit, nothing changes by a pixel. No new
  prop: a rail that does not fit has no other use
- Sources: <https://raw.githubusercontent.com/flutter/flutter/master/packages/flutter/lib/src/material/navigation_rail.dart>; <https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html>; <https://carbondesignsystem.com/components/modal/usage/>

## Reference

- Flutter's Material navigation rail: "Whether the main group of items should be
  scrollable when vertical space is limited"; what stands at its end does not
  scroll with it
  (<https://raw.githubusercontent.com/flutter/flutter/master/packages/flutter/lib/src/material/navigation_rail.dart>, read 2026-12-30)
- WCAG 2.2, Focus Not Obscured: content scrolls "to always display the item with
  keyboard focus using scroll padding". An entry reached by Tab stands clear of
  the fade
  (<https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html>, read 2026-12-30)

## Measured, before and after

A rail of seven destinations and two controls at its foot, 352px tall.

| Where | Before | After |
| --- | --- | --- |
| end of the foot, from the top of the rail | 448px, 98px below its end | 342px, inside |
| destinations shown whole | all seven, over the foot's place | four, the others by scrolling |
| active destination, the last of seven | shown | shown, scrolled there by the rail |

## Done when

- [x] gate: check-packet-done
- [x] test: npm run check
- [x] test: npm run e2e
- [ ] human: as sponsor, on `gallery`, section "Rail in a low window" on a phone held sideways, scrolls the rail to its last entry and reads the section's text
