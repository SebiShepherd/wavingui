# Packet 0006: three places a few pixels off

- Status: **in progress**
- Started: 2026-12-29T14:05:00+01:00
- Issue: #72
- Appetite: **sitting**

## Brief

- Objective: on a phone a row with a tile keeps the same distance to the line
  above as to the one below, the words of a notice stand on the middle of its
  buttons, and a description does not end with one word on a line of its own
- Output: `src/SettingsCard.tsx`, `src/Notice.tsx`, `src/Page.tsx`,
  `src/Card.tsx`, `e2e/alignment.spec.ts`
- Tools: the browser tests and the drawn examples
- Boundaries: a row without a tile, a row on one line and a notice without
  buttons do not change. A tile in `leading` is 32px; another size has no user.
  The margin of `Page` on a phone stays: with touch it is 16px on both sides,
  the wider one stands only where desktop Chromium keeps room for its scrollbar
- Sources: <https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-wrap-style> (read 2026-12-29)

## Reference

- MDN on `text-wrap-style: pretty`: "intended for body copy", "for example, when
  the number of orphans should be kept to a minimum"; a browser that does not
  know it breaks as before
  (<https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-wrap-style>, read 2026-12-29)

## Measured, before and after

| Where | Before | After |
| --- | --- | --- |
| stacked row, line above to tile | 6px | 12px, like the last control to the line below |
| notice, first line to the middle of the buttons | 6px above | on it |
| description, last line | one word | several |

## Done when

- [ ] gate: check-packet-done
- [ ] test: npm run check
- [ ] test: npm run e2e
