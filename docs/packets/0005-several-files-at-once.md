# Packet 0005: several entries of a file list at once

- Status: **in progress**
- Started: 2026-12-29T10:35:00+01:00
- Issue: n/a, WavingPanel's file manager needs it
- Appetite: **sitting**

## Brief

- Objective: a product lets a person pick several entries of a `FileList` with
  mouse, keyboard and finger, and a screen reader hears the name of the bar over
  them in the product's own language
- Output: `src/FileList.tsx`, `src/ActionBar.tsx`, `src/Checkbox.tsx`,
  `src/labels.tsx`, `src/FloatingBar.tsx` (after a dialog the bar measured an
  element that was gone and lost its words; found in WavingPanel), a sample in the gallery, unit and browser tests,
  `docs/specs/0011-file-selection.md`
- Tools: the unit tests, the browser tests and the drawn examples
- Boundaries: a list without `selection` does not change. No dialog for a target
  folder and none for a name that exists: one product needs them so far
- Sources: <https://carbondesignsystem.com/components/data-table/usage/>; <https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html>

## Reference

- Nextcloud Files: a box per entry, shift for a range, Escape puts it down
  (<https://raw.githubusercontent.com/nextcloud/server/master/apps/files/src/components/FileEntry/FileEntryCheckbox.vue>, read 2026-12-29)

## Done when

- [ ] gate: check-packet-done
- [x] test: npm run check
- [x] test: npm run e2e
