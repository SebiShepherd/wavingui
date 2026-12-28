# Packet 0002: the text of a docked bar stays inside it on a phone

- Status: **in progress**
- Started: 2026-12-28T17:10:00+01:00
- Issue: wavingui#56
- Appetite: **sitting**

## Brief

- Objective: at 320 and 390px every part of a docked bar stands inside the bar,
  and nothing of it is dropped
- Output: `FloatingBarNote` in `src/FloatingBar.tsx`, the gallery's sample, a
  browser test, a line in `docs/rules/action-bars.md`
- Tools: the browser tests and the baselines
- Boundaries: the bar over a selection does not change. A product adopts the
  part with its next kit version
- Sources: <https://www.w3.org/WAI/WCAG22/Understanding/reflow>

## Reference

- WCAG 2.2, 1.4.10 Reflow: content is presented "without loss of information or
  functionality" at a width of 320 CSS pixels
  (<https://www.w3.org/WAI/WCAG22/Understanding/reflow>, read 2026-12-28)

## Done when

- [ ] gate: check-packet-done
- [ ] test: npm run check
- [ ] test: npm run e2e
