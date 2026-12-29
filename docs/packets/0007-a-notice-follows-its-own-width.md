# Packet 0007: a notice follows its own width

- Status: **waiting for the sponsor**
- Started: 2026-12-30T00:15:00+01:00
- Issue: #80
- Appetite: **sitting**

## Brief

- Objective: the words of a notice keep a readable width in every box, also in a
  side column on a wide screen and with buttons whose labels are long
- Output: `src/Notice.tsx`, `gallery/Gallery.tsx`, `e2e/alignment.spec.ts`
- Tools: the browser tests and the drawn examples
- Boundaries: a notice without buttons does not change, neither does one with short
  labels in the width of a page. How the button in a notice looks is a question of
  its own and not decided here. No version
- Sources: <https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries> (read 2026-12-30)

## Reference

- MDN on container queries: they "enable you to apply styles to an element based on
  certain attributes of its container"
  (<https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries>, read 2026-12-30)
- The kit does so already in `Breadcrumb`, `SettingsCard`, `FileList` and the
  floating bar.
- Fluent 2: "reflow after the second line pushes a message bar's actions below the
  body"
  (<https://fluent2.microsoft.design/components/web/react/core/messagebar/usage>, read 2026-12-30)

## Measured, before and after

Width of the words, in a window of 1280px.

| Box | Buttons | Before | After |
| --- | --- | --- | --- |
| 320px | one, a long label | 79px | 268px, buttons under them |
| 320px | two long labels, 23 and 24 characters | 0px, the first button over them | 268px, buttons under them |
| width of the page | the same two | 495px | 495px |

The buttons go beside the words from 32rem of room inside the box, and take half of
it at most. Half of 32rem holds a label of about 30 characters.

## Done when

- [x] gate: check-packet-done
- [x] test: npm run check
- [x] test: npm run e2e
- [ ] human: as sponsor, on `gallery`, section "Notices", reads the invented sample texts in their state; they reach no product
