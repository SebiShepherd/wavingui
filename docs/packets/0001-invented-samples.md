# Packet 0001: the gallery's samples are invented

- Status: **in progress**
- Started: 2026-12-28T16:30:00+01:00
- Issue: none; found while the gallery's pictures were made for wavingui#54
- Appetite: **sitting**

## Brief

- Objective: every host, file, folder and address in the gallery is invented,
  and a long name still shows where it breaks
- Output: `gallery/FilesSample.tsx`, `gallery/Gallery.tsx`, the tests that name
  the samples, and the pictures
- Tools: the browser tests and the baselines
- Boundaries: no component changes. An approved specification stays word for
  word
- Sources: <https://www.rfc-editor.org/rfc/rfc2606>

## Reference

- RFC 2606 reserves `.example`, "recommended for use in documentation or as
  examples" (<https://www.rfc-editor.org/rfc/rfc2606>, read 2026-12-28)

## Done when

- [ ] gate: check-packet-done
- [ ] test: npm run check
- [ ] test: npm run e2e
