# Packet 0004: a button that copies one value

- Status: **in progress**
- Started: 2026-12-28T22:27:00+01:00
- Issue: n/a, WavingPanel's page of DNS records needs it
- Appetite: **sitting**

## Brief

- Objective: a product puts a copy button beside a value, or makes a field the
  button on a phone, and the person sees whether it worked. `Prose` uses the
  same button, so the behaviour is written once
- Output: `src/CopyButton.tsx`, `src/Prose.tsx`, a gallery section, unit tests,
  baselines, `docs/specs/0010-copy-button.md`
- Tools: the unit tests, the browser tests and the baselines
- Boundaries: the look of a code block in `Prose` does not change; its button
  gains the tooltip every icon-only control has, and a cross when the browser
  refuses. No button that copies a whole row
- Sources: <https://github.com/cloudscape-design/components/blob/main/src/copy-to-clipboard/internal.tsx>; <https://www.nngroup.com/articles/gestalt-proximity/>

## Reference

- AWS Cloudscape, variant "inline": the button before the value
  (<https://github.com/cloudscape-design/components/blob/main/src/copy-to-clipboard/internal.tsx>, read 2026-12-27)

## Done when

- [ ] gate: check-packet-done
- [ ] test: npm run check
- [ ] test: npm run e2e
