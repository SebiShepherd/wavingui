# Spec 0011: several entries of a file list at once

Status: **derived, not separately approved.** The need is WavingPanel's file
manager: a person picks several files and moves, copies or deletes them with one
action. The bar for that action exists (`ActionBar`), the list had no selection.

## Rows

| Row | Kit export | What it does |
| --- | --- | --- |
| FS1 | `FileList`, `selection` | A box in front of every entry and one above for all of them. Without the prop the list is what it was. |
| FS2 | `FileEntry.selectable` | `false` for an entry nothing can be done with, such as a link. It has no box, and "Select all" leaves it out. |
| FS3 | `Labels` | `selectAll`, `selectEntry`, and `actionsFor`, the name of an `ActionBar`, which was English in every product. |

## Behaviour

- **The boxes are always there,** at every width. A mode that brings them would be one
  more step on a phone, and nothing says that it exists.
- **Only the box selects, the name opens.** FileGator let the space around the box open
  the file and took it back: people "downloaded it instead of selecting it". So 44px
  around the box belong to the box (WCAG 2.5.5; 2.5.8 asks for 24).
- Shift takes everything since the last box and gives it the state of the one that ended
  the range. Escape puts the selection down, unless a dialog is open: then Escape is the
  dialog's.
- **The entries' own actions stand back** while something is selected: `inert`, at their
  place, at 40 percent. Beside a bar over several they read as its buttons. They come
  back with the last box, so they are switched off and not hidden.
- The count is said by a polite status, without moving the focus (WCAG 4.1.3).
- **The product shows the bar and leaves room for it under the list,** so that the last
  entry can be scrolled free. The kit does not know what stands under the list.

## Reference

- Nextcloud Files, a box per entry, shift for a range, Escape: https://raw.githubusercontent.com/nextcloud/server/master/apps/files/src/components/FileEntry/FileEntryCheckbox.vue, read 2026-12-29
- FileGator 8, only the name opens: https://raw.githubusercontent.com/filegator/filegator/v8.2.0/internal/app/frontend/js/views/browser.js, read 2026-12-29
- Carbon, data table: "single action icons and overflow menus on the row should be disabled": https://carbondesignsystem.com/components/data-table/usage/, read 2026-12-29
- WCAG 2.2, 2.5.8 and 4.1.3: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html, https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html, read 2026-12-29
