# Spec 0009: the distance between a field and its texts, and the scrim

- Status: **proposal, built on a branch, waiting for the sponsor's look at the
  pictures**
- Started: 2026-12-27
- Research: `docs/research/field-spacing.md`, committed on this branch before
  any change to the kit
- Cause: the sponsor on WavingPanel's dialog "Webseite löschen?", dark theme,
  phone: the distance between the field and the words above it is smaller than
  the distance between the lines of those words

## What was wrong

**The label.** Each form set the distance itself with `space-y-1.5` on the
wrapper. Tailwind 4 turns that into a margin under every child but the last, a
`<label>` is an inline box, and an inline box ignores a vertical margin. So the
6px stood in the code and not on the screen. A `<span className="block">`, as in
the gallery's own samples, did get them, which is why the gallery looked right.

**The scrim.** `--color-scrim` was 45% of `--color-fg`. The text colour is light
in the dark theme, so the page behind a dialog got lighter.

## Audit, measured in the browser

`e2e/field-gaps.ts`, at 390 and 1280px, kit v0.9.5, WavingPanel `886a733`, 24
screens and dialog states. Distance: last baseline to the field's edge, or the
field's edge to the capitals under it. Line gap: baseline to the capitals of the
next line of the same text. Both widths gave the same values.

| Place | Text | Distance | Line gap | Verdict | On this branch |
|---|---|---|---|---|---|
| WavingPanel, dialog "Webseite löschen?" | label, two lines | 5.3 | 10 | too close | 13.3 |
| WavingPanel, "Zugang" | "Name des neuen Passkeys" | 6 | 14 | too close | 14 |
| WavingPanel, way back in | "Name des Geräts" | 6 | 14 | too close | 14 |
| WavingPanel, "Webseiten" | "Neue statische Webseite" | 6 | 14 | too close | 14 |
| WavingPanel, "Adressen" | "Weiterer Name" | 6 | 14 | too close | 14 |
| WavingPanel, "Repository" | three labels | 6 | 14 | too close | 13.3, line gap 10.3 |
| WavingPanel, edit a file | "Inhalt von index.html" | 6 | 14 | too close | 17.3, line gap 10.3 |
| WavingPanel, dialogs new file, new folder, rename | "Name" | 6 | 14 | too close | 13.3, line gap 10.3 |
| Gallery, auth frame | "Email", "Password" | 6 | 14 | too close | 14 |
| Gallery, fields | four labels | 11.3 | 10.3 | holds | 13.3 |
| WavingPanel and gallery, hint or error under a field | five texts | 10 | 9.8 | holds | 10 |
| WavingPanel, dialogs new file, new folder, rename | title to "Name" | 15.5 | n/a | almost as close as the label is to its field | 22.5 |
| Between two fields or groups | all | 21 and more | n/a | holds | 21 and more |

All ten labels of WavingPanel were wrong, and two of the gallery's six. Not one
hint was.

## The rule

1. **8px under a label, 6px above a hint or error.** The field carries both
   (`field-gaps` in `wavingui.css`, worn by `FIELD`).
2. **Between two fields 16px or more.** That stays the form's `space-y-4`.
3. **The scrim is an ink of its own**: `rgb(26 26 24 / 0.45)` in the light
   theme, as it looked before, and black at 60% in the dark one.

## Why these values and this place

- **8px**, as Carbon and USWDS. Four systems take 4 or 5px, and with this
  font that fails: under a 14px text the baseline ends 5.3px above the end of
  its line, so 4px gives 9.3 against a line gap of 10. 6px gives 11.3 and holds
  by one pixel. 8px gives 13.3 to 10, the same ratio as USWDS paints (13 to 10).
- **6px under the field** is what stood there and it holds. The references take
  4px; with this font that gives 8 against 9.8.
- **On the field.** In every reference the component sets the distance and never
  the person who writes the form. USWDS puts it on the input. Here every form
  wears `FIELD`, while only two of ten labels wore `FIELD_LABEL`, so on the
  field it reaches all of them without a change in any product.
- **Not in a flex or grid parent.** Hikaru has rows with the label beside the
  field, and a parent with a `gap` already has its distance.
- **60% in the dark theme**: Carbon and Atlassian. Both also paint black or
  almost black in either theme.

Rejected: a `Field` component (a prop for every kind of control, and every form
rewritten); the distance on `FIELD_LABEL` alone (eight of ten labels do not wear
it); `block` alone (holds by one pixel, and only where the wrapper has a
distance).

## What changes with it

- `Dialog` sets the 10px between title and body itself. Each dialog had written
  them, and WavingPanel's name dialogs had not. A caller's own `mt-*` on the
  first element collapses into it, the larger one holds.
- `FIELD_LABEL` is `block`, so a label that wraps keeps its own line height.
- A caller's `mt-*` on a field directly under its label no longer wins. None of
  the products has one.
- WavingPanel: nothing to change. KnowYourLimit: nothing to change, read from
  the source and not measured.

## What keeps it

`e2e/field-spacing.spec.ts`, at 390 and 1280px over the gallery and in its
"Type to confirm" dialog: no text sits closer to its field than its own line
gap, and a label is closer to its field than to what stands over it. A label
beside its field stays on its middle line. The scrim takes at least a third of
the light from the page, in both themes. On v0.9.5's code the spacing test fails
at both widths and the scrim test fails in the dark theme.
