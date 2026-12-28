# Spec 0010: one value to the clipboard

Status: **derived, not separately approved.** The need is WavingPanel's page of DNS
records: a person carries a name and a value from the panel into the form of another
provider. The kit had the behaviour once, for code blocks in `Prose` (spec 0005).

## Rows

| Row | Kit export | What it does |
| --- | --- | --- |
| CB1 | `CopyButton` | An icon button that copies `value`, named by `label`. |
| CB2 | `CopyField` | A named value as one button as wide as its place, for a phone. Three lines at most on the screen, all of the value in the clipboard. |
| CB3 | `Prose` | Puts a `CopyButton` on each code block instead of a button of its own. |

## Behaviour, one for all three

- The glyph turns into a tick for two seconds, counted from the last press, and the
  button is called `copied` meanwhile. One polite live region says it, again for a
  second copy (WCAG 4.1.3).
- **New: a refusal is seen, not only heard.** A cross stands there for the same two
  seconds and the button is called `notCopied`. Until now `Prose` told only a screen
  reader, so everyone else pasted whatever was in the clipboard before.
- The words `copied` and `notCopied` come from `Labels` as before. What is copied
  comes from the product with `label`, because the kit does not know it.

## Where the button stands

**Before its value, in a table.** Behind values of different length it stands at
another place in every row, and in a column of its own at the right it stands far
from a short value: "far-away items can be easily overlooked by task-focused users".
Before the value every button of a column has one place and touches what it copies.
AWS Cloudscape does so in its variant "inline"; the other products read put it behind.
A table aligns the row to the first line of the value.

**The whole field, on a phone.** The words "Name" and "Value" above, the glyph at the
right edge, one target at least 44px high.

## Reference

- AWS Cloudscape, copy to clipboard: https://github.com/cloudscape-design/components/blob/main/src/copy-to-clipboard/internal.tsx, read 2026-12-27
- NN/g, proximity: https://www.nngroup.com/articles/gestalt-proximity/, read 2026-12-27
- MDN, Clipboard.writeText(): https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText, read 2026-12-05
- W3C, Understanding 4.1.3 Status Messages: https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html, read 2026-12-05
- W3C, Understanding 2.5.5 Target Size (Enhanced), 44px: https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html, read 2026-12-28
