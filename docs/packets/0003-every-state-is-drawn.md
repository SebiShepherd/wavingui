# Packet 0003: every state is drawn before and after a change

- Status: **in progress**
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

## Done when

- [ ] gate: check-packet-done
- [ ] test: npm run check
- [ ] test: npm run e2e
- [ ] test: the five planted faults, each found
