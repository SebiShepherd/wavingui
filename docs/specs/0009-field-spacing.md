# Spec 0009: distances of fields and boxes, the type scale, the notice and the scrim

- Status: **built, waiting for approval** (sponsor review: @SebiShepherd on
  #53). The points below he decided on six pictures, in chat on 2026-12-27
- Started: 2026-12-27
- Research: `docs/research/field-spacing.md` and
  `docs/research/type-help-and-notices.md`, each committed on this branch before
  the change it is for
- Cause: the sponsor on WavingPanel's dialog "Webseite löschen?", dark theme,
  phone: the distance between the field and the words above it is smaller than
  the distance between the lines of those words. Later the same day: a result box
  touches the line above it, the hint under a field is too small to read without
  leaning in, and the sentence that a site is read-only is overlooked

## The sponsor's decisions, 2026-12-27

1. Distances, sizes and scrim: "Ich denke, die Abstände passen jetzt so."
2. The hint of a field: form B, one short sentence visible and the rest behind
   the info symbol, on the condition that hiding longer explanations agrees with
   common recommendations. It does within limits: nothing whose absence makes
   something go wrong (part 3). In the evening he chose form C instead: one
   sentence and no symbol. WavingPanel then has no use for `InfoTip`; it stays in
   the kit for a product that comes to the last of the five steps.
3. The notice replaces the products' own boxes (part 4).

How much text a screen needs at all is being researched separately at his request.
The result replaces the section "An explanation that is too long" in
`docs/rules/messages.md`; nothing else here depends on it.

Pictures, before with v0.9.5 and after with this branch, built from the kit's own
components with invented content: `docs/design/mockups/0009-*.png`.

He also asked how other projects take this over, and which box is used when.
`docs/rules/messages.md` ships in the package and answers it, `SKILL.md` points
there, the components bring their distances with them, and `check-kit-copies.mjs`
fails a box drawn by hand.

Part 1 is the distance of fields and the scrim, part 2 the sizes, part 3 what may
stand behind a symbol, part 4 the box for a message.

# Part 1: fields and scrim

## What was wrong

**The label.** Each form set the distance itself with `space-y-1.5` on the
wrapper. Tailwind 4 turns that into a margin under every child but the last, a
`<label>` is an inline box, and an inline box ignores a vertical margin. So the
6px stood in the code and not on the screen. A `<span className="block">`, as in
the gallery's own samples, did get them, which is why the gallery looked right.

**The scrim.** `--color-scrim` was 45% of `--color-fg`. The text colour is light
in the dark theme, so the page behind a dialog got lighter.

## Audit, measured in the browser

`e2e/field-gaps.ts`, at 390 and 1280px, kit v0.9.5, WavingPanel `886a733`, 26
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
| WavingPanel and gallery, hint or error under a field | six texts | 10 | 9.8 | holds | 10 |
| WavingPanel, dialogs new file, new folder, rename | title to "Name" | 15.5 | n/a | almost as close as the label is to its field | 22.5 |
| Between two fields | all | 24 and more | n/a | holds | 21 and more |

All ten labels of WavingPanel were wrong, and two of the gallery's six. Not one
hint was. Where a label does not wear `FIELD_LABEL` it takes the line height of
the page around it, 24px, and then the two values are equal and not more.

## The rule

1. **8px under a label, 6px above a hint or error.** The field carries both
   (`field-gaps` in `wavingui.css`, worn by `FIELD`).
2. **Between two fields 16px or more.** That stays the form's `space-y-4`.
3. **The scrim is an ink of its own**: `rgb(26 26 24 / 0.45)` in the light
   theme, as it looked before, and black at 60% in the dark one.

## Why these values and this place

- **8px**, as Carbon and USWDS. Four systems take 4 or 5px, and with this
  font that fails: in a dialog's 14px text a label's baseline lies 5.3px above
  the end of its line, so 4px gives 9.3 against a line gap of 10. 6px gives 11.3 and holds
  by one pixel. 8px gives 13.3 to 10, the same ratio as USWDS paints (13 to 10).
- **6px under the field** is what stood there and it holds. The references take
  4px; with this font that gives 8 against 9.8.
- **On the field.** In every reference the component sets the distance and never
  the person who writes the form. USWDS puts it on the input. Here every form
  wears `FIELD`, while five of WavingPanel's ten labels do not wear
  `FIELD_LABEL`, so on the field it reaches all of them without a change there.
- **Not in a flex or grid parent.** Hikaru has rows with the label beside the
  field, and a parent with a `gap` already has its distance.
- **60% in the dark theme**: Carbon and Atlassian. Both also paint black or
  almost black in either theme.

Rejected: a `Field` component (a prop for every kind of control, and every form
rewritten); the distance on `FIELD_LABEL` alone (five of ten labels do not wear
it); `block` alone (holds by one pixel, and only where the wrapper has a
distance).

## What changes with it

- `Dialog` sets the 10px between title and body itself. Each dialog had written
  them, and WavingPanel's name dialogs had not. A caller's own `mt-*` on the
  first element collapses into it, the larger one holds.
- `FIELD_LABEL` is `block`, so a label that wraps keeps its own line height.
- A caller's `mt-*` on a field directly under its label no longer wins. None of
  the products has one.
- No product has to change a form for it.

# Part 2: the type scale (T8 of spec 0001)

## Today, measured on 20 screens and states of WavingPanel

Eleven sizes on a laptop: 11, 12, 12.5, 13, 13.5, 14, 14.5, 15, 18, 22 and 26px.
Every hint and every description in a settings card stands at 12 or 12.5px, 8 of
37 sentences on a laptop. 19 sentences run past 80 characters in a line, the
longest 154. The sizes with a decimal are px, `text-sm` and `text-xs` are rem, so
a reader who sets a larger size in the browser gets a larger body and the same
small label.

Contrast is not the cause. `subtle` has 4.91, 5.12 and 4.54 to 1 in the light
theme on page, card and raised surface, 5.43, 5.02 and 4.51 in the dark one. All
pass 4.5:1. Dialogs and menus stand on the raised surface, so a hint there passes
by a hundredth and has no room to be small as well.

## Five steps

| Step | Size and line | For | Takes in |
|---|---|---|---|
| `text-xs` | 12/16 | a word in a shape: badge, key, table head, a time, a version. Never a sentence | 10, 11, 12 |
| `text-sm` | 14/20 | everything that is read: body, label, hint, error, table, button | 12 as a hint, 12.5, 13, 13.5, 14 |
| `text-base` | 16/24 | the lead under a page title, a card title, long documents | 14.5, 15 |
| `text-lg` | 18/28 | the title of a dialog or a section | 17, 18 |
| `text-2xl` | 24/32 | the title of a page | 22, 26 |

- They are Tailwind's own names, already in rem and with a line height, so there
  is no new token. 12, 14 and 16 are the steps Primer, Carbon, Atlassian and
  Material share.
- **The hint takes 14**, as GOV.UK and USWDS set it in the size of the body. The
  other four take 12, and the sponsor is the reader who cannot read that. What
  tells a hint from the body is its colour and its place.
- **No text that is read gets smaller.** The page title loses 2px.
- **A line holds about 80 characters**: `max-w-read`, 55ch. Tailwind's
  `max-w-prose` (65ch) holds 95 in this font.
- The phone has the same sizes, as in five of six web systems.
- Badge and `PHP` tile go from 11 to 12. Spec 0007 kept 11 on purpose, as
  Hikaru's smallest step and within Apple's minimum; one step less is what a
  scale is for.

`.prose`, the long documents: text goes from 15 to 16px, code to 14, headings keep
their own ratio. Its 65ch held about 95 characters and not the 80 its comment
claimed. Running text now ends at `--container-read` as well; tables and code
blocks keep the 65ch, because they need the width.

# Part 3: what may stand behind a symbol

NN/g: "assume that most users will never see the info tip". So a text goes behind
the symbol only when nothing goes wrong for somebody who never opens it, and it is
the last of five steps: leave out, shorten to one sentence, say it when it matters,
link to the page that explains it, and only then the symbol
(`docs/rules/messages.md`). The sponsor asked for better ways than the symbol on
2026-12-27; the order and what supports each step are in the research, section 2.

| Kind of text | Place | Example in WavingPanel |
|---|---|---|
| A limit or a form the input must have | visible, under the field | file types and 100 MB; "Mit einer Endung wie .html" |
| A consequence that cannot be taken back, or that replaces something | visible, before the button | "ersetzt alle bisherigen Dateien" |
| A state that changes what works | visible, in a notice | read-only through a repository |
| An error | visible, at the field or in a notice | all |
| What the page is for | visible, one or two sentences | the lead |
| What happens next, where to find a value, why something is asked, how it works inside | short and visible, or behind the symbol | the DNS entry, where the content comes from |

The hint of "Neue statische Webseite" has four sentences and none of them is a
limit. GOV.UK asks for "a single short sentence". "Die Webseite zeigt zuerst eine
Platzhalterseite." stays and "Jeder Hostname ist möglich" goes, because it says that
there is no rule. The DNS entry and the ways to the content are behind the symbol
in form B, which the sponsor chose. The order leads to a form C without a symbol:
the result of creating a site names the DNS entry already, with its values, and can
name the ways to the content. The sponsor took form C. The symbol opens by click and tap, stays until it is closed, and is a
button with a name.

**`InfoTip`** is the symbol: a toggletip. It opens by click, tap, Enter or Space,
not by a pointer passing over it, and stays until its button is pressed again,
Escape, or a press elsewhere (Carbon's toggletip). In a dialog Escape closes the
explanation first. The button is named after the words it explains, 36px large
without making its line taller (WCAG 2.5.8 asks for 24), and a live region beside
it says the text once. The panel is at most 288px wide, as Carbon's, and keeps 8px
to every edge of the screen.

For that `AnchoredPopover` measures the screen by the root element and no longer by
`window.innerWidth`, which grows on a phone with a page wider than the screen: at
320px the panel hung over the edge. Every menu of the kit gains by it.

`FIELD_HEAD` holds a label with its symbol above a field and keeps the 8px.

# Part 4: the notice

The kit had no box for a message. WavingPanel drew its own eleven times in seven
files, with seven slightly different sets of classes, and none for a standing
message.

`Notice` has four tones (`info`, `success`, `warning`, `danger`), a `role` for a
message that appears while the page is open, and an `action`. One component for a
standing message and for a result, as in Primer, USWDS and Atlassian. The tone is
in the icon and the ground, the words stay in the text colour: 11 to 15 to 1 on
all four grounds, where the coloured words had 4.7 in the light theme.

**It keeps 16px to its neighbours**, above and below, and sets them itself. USWDS
takes 16, GOV.UK 20 to 30. Before, the result in the file manager stood 0px under
the line above it, because the caller pulled it up with `-mt-4`; other lists
followed after 12px. A neighbour's own margin collapses into it. In a flex or
grid parent, that parent's `gap` comes on top.

**The icon stands on the first line**, in a box of one line and of several. The
sponsor asked whether it should be centred, as in the toast. Primer's Banner has
`align-items: start`
(https://raw.githubusercontent.com/primer/react/main/packages/react/src/Banner/Banner.module.css)
and Carbon's inline notification a fixed margin of 14px above the icon
(https://raw.githubusercontent.com/carbon-design-system/carbon/main/packages/styles/scss/components/notification/_inline-notification.scss),
both read 2026-12-27. Reading starts at the first line, and beside the third of five
lines the icon would point at nothing. With one line the first line is the middle
of the box. The toast centres because it has one line and buttons.

**A long host name** breaks only before its domain, by the toast's `softBreaks`,
when the message is a string.

**Which box when** is in `docs/rules/messages.md`.

What it does not replace: the toast for a result that needs no place on the page,
the text under a field for an error of that field.

# All parts

## What keeps it

`e2e/type-scale.spec.ts`, at 390 and 1280px: every text of the gallery takes one
of the five steps, a sentence has at least 14px and at most 90 characters in a
line. On the sizes before this spec it fails.

`e2e/field-spacing.spec.ts`, at 390 and 1280px over the gallery and in its
"Type to confirm" dialog: no text sits closer to its field than its own line
gap, and a label is closer to its field than to what stands over it. A label
beside its field stays on its middle line. The scrim takes at least a third of
the light from the page, in both themes. On v0.9.5's code the spacing test fails
at both widths and the scrim test fails in the dark theme. A notice stands 16px
from what is above and below it, and its icon on the middle of the first line.

`e2e/info-tip.spec.ts`: pointer, keyboard and finger, 320 and 390px wide, the
target, the live region, and Escape in a dialog.

`tools/check-kit-copies.mjs`, which products run in CI, fails an element that has a
wash as its ground, a field's or card's corners and a padding: a message box drawn
by hand. Tried on 2026-12-27: 11 of 11 boxes in WavingPanel's main, none after
their replacement, none wrongly in KnowYourLimit, 15 in Hikaru. The same exceptions
as for copies apply, under the name `Notice`.

## Consumers

- **WavingPanel**: tried on a local branch. Forms need no change. Its eleven boxes
  become `Notice`, its own sizes take the steps, 20 lines less in total.
- **Hikaru** does not run on the kit yet (packet 0028 is approved, not built) and
  is read from the source, not measured. It has the same inline labels, 13 of them
  on its copy of `FIELD_INPUT`, about 20 more on field classes of its own; four
  hand-written scrims from `bg-fg/45`, which lighten in the dark theme; twelve
  sizes in brackets, 176 uses of `text-xs`; and rows with the label beside the
  field, which this spec leaves alone.
- **KnowYourLimit** is on v0.8.2, read from the source, not measured: its labels
  come right by themselves.
