# Packet 0003: every state is drawn before and after a change

- Status: **done**
- Started: 2026-12-28T22:05:00+01:00
- Issue: wavingui#54
- Appetite: **sitting**

## Brief

- Objective: a pull request shows every visible effect of a change, in both
  themes and in what opens on a click, and names a changed line no picture shows
- Output: `e2e/draw-examples.mjs`, `visual.examples` in `kagami.config.mjs`, the
  baselines that go
- Tools: Playwright, Vite and `istanbul-lib-instrument`, which counts the lines
  that ran
- Boundaries: a gap is told and refuses nothing. No component changes
- Sources: <https://playwright.dev/docs/test-snapshots>,
  <https://github.com/istanbuljs/istanbuljs/tree/main/packages/istanbul-lib-instrument>

## Reference

- Playwright: "Browser rendering can vary based on the host OS, version,
  settings, hardware" (<https://playwright.dev/docs/test-snapshots>, read
  2026-12-27). Taken: before and after are drawn on one machine in one run, so
  no committed picture has to match another machine.

## Measured

2026-12-28, one planted fault at a time, 192 views compared each time:

| Planted fault | Came out as | Views shown | Shown by mistake |
| --- | --- | --- | --- |
| error view | picture | 4 | 0 |
| open menu | picture | 4 | 0 |
| locked button | picture | 8 | 0 |
| dark colour | picture | 10 | 0 |
| message, the kit's own words for lack of a server | a gap, `src/labels.tsx:75` | 0 | 0 |

The run itself counted four of the eight views of the locked button as shown by
mistake. The list of examples was wrong: the pager has locked buttons too, and
its pictures show the fault. The list names it now; the run was not repeated.

One drawing takes 3 to 4 minutes on a busy machine. Two drawings of the same
commit differed in no view, and in another pair in one pixel of a focus ring,
which the second drawing sorts out. 432 of 2495 lines with code in `src/` run in
no example, most of them handlers of a key or a pointer.

## Done when

- [x] gate: check-packet-done
- [x] test: npm run check
- [x] test: npm run e2e
- [x] test: the five planted faults, each found
