# The notice: its action, the width of its words, and their middle

Question, asked on 2026-12-29 after the sponsor saw a warning with a button in an
application that uses the kit (v0.12.1): "the button looks greyed out". Why does
it, how do other kits draw the action inside a tinted message, and what would
settle it here?

Mock-ups from the real components: <https://github.com/SebiShepherd/wavingui/pull/79>.
**On 2026-12-30 the sponsor chose D**, "sieht zwar nicht am schönsten aus, aber
funktioniert zumindest immer" (not the prettiest, but it works everywhere). What is
said below about today's button is the state before that.

The same day he refused the notice as it stood: its words were kept to a reading width
in a box with room beside them, and words and button were not on one middle. The two
sections after this one are about that.

## The width of the words

Question: may the words of a notice take the whole width of the box?

**WCAG 1.4.8, Visual Presentation, is level AAA** and speaks of "blocks of text", which
it defines as "more than one sentence of text". For those "a mechanism is available"
to reach a width of "no more than 80 characters or glyphs". Two of the listed
techniques settle that point, each by itself:

- G204: "Not interfering with the user agent's reflow of text as the viewing window is
  narrowed". The reader narrows the window and the lines follow. A notice without a
  width of its own does that.
- C20: relative measurements for a column, so that lines can average 80 characters.
  That is what the cap did.

So the criterion does not ask for a cap. What it says for one: long lines "can become
a significant barrier" to people with some reading or vision disabilities, who "have
trouble keeping their place". That weighs on a text of many lines, where the eye has
to find the next one again and again. A notice is one or two sentences.

| Kit | Words in a message on the page | The box |
|---|---|---|
| Primer, Banner | no cap: `minmax(0, 1fr)` | the width of its place |
| Atlassian, section message | no cap: `flex-grow: 1` | the width of its place |
| USWDS, alert | no cap on `.usa-alert__text` | the width of its place |
| Carbon, inline notification | no cap on the words | at most 832px in the code, while the guidance says "They can expand to fill the container or content area they relate to" |

- **None of the four keeps the words narrower than the box they stand in.** Where there
  is a limit, as in Carbon, box and words end together, so no empty half is seen.
- Carbon on the length: "should not exceed two lines of text". That is for the writer.
- A page of the kit is 1080px wide at most, and a line there holds about 160
  characters. One or two sentences make one or two lines.

**Taken:** no cap. `max-w-read` stays for text that is read as a paragraph.
**Not taken:** the limit on the box as in Carbon. A notice then ends before the list or
card under it, and the sponsor asked for the room to be used.

### One word on the last line

`text-wrap: pretty` is for text where "the number of orphans should be kept to a
minimum", `balance` for headings: it makes all lines equally long, and a notice of two
lines would leave half of the box empty again. Measured in Chromium with five messages
in boxes from 260 to 1080px, 497 cases with more than one line: left to itself the
browser ends 80 of them with a single word, with `pretty` none. A browser that does not
know the value breaks as before; that is Firefox today, while Chrome has it since 130 and
Safari since 26.

## Words and buttons on one middle

- Fluent, one line: `align-items: center` for the whole bar. As soon as the words wrap
  it sets `start` and puts the buttons under them.
- Primer: `align-items: start` for icon, words and buttons, with paddings that put the
  first line and the buttons on one height. With several lines the button stands at the
  top.
- Ours was Primer's way with 6px over the words. With one line that is the middle. With
  two, words and button are 10px apart and the words 3px under the middle of the box;
  with five lines it is 40px. The sponsor saw it at once.

**Taken:** one middle for words and buttons, whatever the number of lines. This is his
decision and no kit's rule: Primer's top alignment is as common. The icon stays on the
first line (spec 0009).

## Measured

Contrast ratios after WCAG, from the tokens in `css/wavingui.css`, checked against
the computed colours of the drawn buttons.

| | Light | Dark |
|---|---|---|
| words of the notice on its ground, four tones | 14.96 to 15.50 | 11.36 to 13.58 |
| label of `secondary` on its fill | 6.56 | 8.20 |
| label of a disabled button on its fill | 3.97 | 3.94 |
| **ink of `secondary` against ink of disabled** | **1.34** | **1.51** |
| **fill of `secondary` against fill of disabled** | **1.24** | **1.38** |
| frame of `secondary` against its own fill | 1.24 | 1.38 |
| frame and fill of a disabled button against each other | 1 (the same colour) | 1 |

On the ground of each tone:

| Ground | Fill of `secondary` | Frame of `secondary` | Fill of disabled |
|---|---|---|---|
| warning, light / dark | 1.08 / 1.42 | 1.15 / 1.03 | 1.15 / 1.03 |
| info, light / dark | 1.09 / 1.21 | 1.13 / 1.14 | 1.13 / 1.14 |
| danger, light / dark | 1.12 / 1.24 | 1.11 / 1.11 | 1.11 / 1.11 |
| success, light / dark | 1.09 / 1.45 | 1.14 / 1.05 | 1.14 / 1.05 |

What this says:

- **Nothing breaks a floor.** 6.56:1 is readable and passes WCAG 1.4.3. It is not a
  matter of legibility but of rank.
- **The button is the weakest thing in the box.** Its label has less than half the
  contrast of the sentence beside it, and neither fill nor frame stands out from
  the tinted ground.
- **It is close to disabled in every part:** warm grey words, a pale fill, a frame
  in the very colour that fills a disabled button. The two are told apart by the
  fill alone, at 1.24:1, and only where both can be seen.
- It is no property of the notice. `secondary` on a white card has the same ink, and
  there the same holds (`on-a-page.png` in #79).

Issue #5 named the reverse, a disabled `secondary` that looked enabled. That was
settled by filling the disabled one. The enabled one stayed as grey as it was.

## How others draw it

| Kit | The action in a tinted message | Its ink |
|---|---|---|
| Primer | first action a `default` button, second an `invisible` one | the text colour (`--button-default-fgColor-rest`), not the muted one |
| Polaris (archived in 2026) | one or two default buttons | the text colour (`--p-color-text`) on a fill with a shadow |
| Fluent 2 | a button, a link or both | the first text colour (`colorNeutralForeground1`) |
| Carbon | a `ghost` button in a notice on the page, `tertiary` in a toast | the link colour |
| Atlassian | "One or more links" | the link colour, medium weight (`--ds-link`) |
| Material | a text button | the primary colour |
| GOV.UK | a link; in the green banner a green one | the colour of the message |

- **Nobody uses the muted ink for an action.** Where the action has a frame or a
  fill, its words are as strong as the text. Where it has neither, they are in the
  colour of a link.
- With two actions Primer ranks them: "one of them must be primary and the other
  must be secondary". Carbon puts the action under the text on a phone, as the kit
  does.
- Fluent: "Warnings must include a button, link, or both to help prevent a problem."
  So the action is no ornament of a warning.

## Is grey taken for disabled?

- NN/g describes what tells people that a button is disabled: "A light gray or
  otherwise desaturated color or a more muted version of its abled state" and "Lower
  contrast between the label and the background". The kit's `secondary` has the
  first, and beside the sentence of a notice the second as well.
- UX Movement, an opinion and no study: "When they see a gray button, they won't know
  for sure if it's disabled unless they click it."
- Ubuntu had it reported as a defect: "Grey buttons with white text look disabled
  (but they're not)".
- NN/g measured with 71 people that weak signs of clickability cost time: "On average
  participants spent 22% more time". Weak in that study were text links that look
  like text and ghost buttons; strong were underlined blue text and buttons with
  depth.
- **No study was found that shows people two buttons of one kit and asks which of
  them is disabled.** That grey reads as disabled is a convention with good reasons,
  not a measured fact.
- WCAG 1.4.11 does not ask for a frame: a visible boundary "is not required" where the
  text shows that the control is there. A stronger frame is a choice.

## Four ways

Contrast of the words on what lies behind them; the lowest of the four tones.

| | A: words in the accent | B: light button, dark words | C: in the colour of the message | D: every `secondary` stronger |
|---|---|---|---|---|
| Drawn as | Atlassian, Material, Carbon; the action in our own toast | Primer, Polaris, Fluent | the green banner of GOV.UK | Primer, Polaris, Fluent, everywhere |
| Words, light / dark | 4.77 / 4.85 | 17.43 / 15.18 | 4.66 / 5.80 | 17.43 / 15.18 |
| Frame | none | none, a shadow | the ink of the words | `faint`, 2.21 / 2.68 on its fill |
| Ink against disabled | another hue | 3.40 / 3.02 | another hue | 3.40 / 3.02 |
| Two actions | side by side, the same rank | the second is words alone | the second is words alone | two equal buttons |
| What else changes | only notices | only notices | only notices | the cancel button of dialogs, the pager, the upload button, and every such button of every product |
| Against it | the weakest sign that it can be pressed; blue stands on amber, red and green; a product's own accent has to hold 4.5:1 on four grounds, which no gate checks | a second look for the same button, once in a notice and once beside it; on a card `secondary` stays grey | a red "Pick a time" looks like the button that deletes; amber already means "stays inside the house" | the largest change; more buttons ask for attention on a full page |

On a phone all four stay under the text. A aligns with the words of the message,
because it has no edge of its own.

## Recommendation: D

**What sources carry:** the grey is in `secondary` and not in the notice, so the repair
belongs there; the three kits that put a framed button into a message give it the
ink of the text; and the marks NN/g names for disabled go away in every place at
once. No product has to change a line.

**What is taste:** how strong the frame is. `faint` is the next existing colour after
`border`; D also works with the frame of today and only the ink changed, which is
the smaller step. And that a page with many such buttons stays calm has to be
looked at in the products, not in a mock-up.

**If calm counts more than being seen as a button, A is the second choice.** It is what
the toast already does, and it settles the notice. The grey button on a card would
stay as it is.

C is not advised: colour would say two things at once, what kind of message this is
and what the button does.

## Found on the way

In a narrow column on a wide screen a notice with two actions breaks its text into
single letters. The change from "under" to "beside" followed the width of the window
(`sm:`) and not that of the notice. Seen at 320px of width in a 1600px window, repaired
in packet 0007 (#80).

## Sources

All read 2026-12-30.

- https://primer.style/product/components/banner/guidelines/, read 2026-12-30
- https://raw.githubusercontent.com/primer/react/main/packages/react/src/Banner/Banner.tsx
  and `Button/ButtonBase.module.css` beside it, read 2026-12-30: the variants and the ink
- https://github.com/Shopify/polaris-react-archive, read 2026-12-30: `Banner.tsx` and
  `Button.module.css`; "This repository is archived and unmaintained"
- https://fluent2.microsoft.design/components/web/react/core/messagebar/usage, read 2026-12-30
- https://unpkg.com/@fluentui/react-button/lib/components/Button/useButtonStyles.styles.raw.js,
  read 2026-12-30
- https://www.carbondesignsystem.com/building-blocks/core/components/notification/guidelines,
  read 2026-12-30: "Actionable inline notifications have a ghost button action"
- https://atlassian.design/components/section-message/usage, read 2026-12-30: "One or more
  links that enable people to act on the section message content"
- https://unpkg.com/@atlaskit/section-message/dist/esm/section-message-action.compiled.css,
  read 2026-12-30
- https://github.com/material-components/material-components-web/tree/master/packages/mdc-banner,
  read 2026-12-30: the action is a plain `mdc-button`, whose label is `primary`
- https://raw.githubusercontent.com/alphagov/govuk-frontend/main/packages/govuk-frontend/src/govuk/components/notification-banner/_mixin.scss,
  read 2026-12-30: `govuk-link-style-success`
- https://www.nngroup.com/articles/button-states-communicate-interaction/, read 2026-12-30
- https://www.nngroup.com/articles/flat-ui-less-attention-cause-uncertainty/, read 2026-12-30
- https://uxmovement.com/buttons/why-you-shouldnt-gray-out-disabled-buttons/, read 2026-12-30
- https://bugs.launchpad.net/ubuntu-ux/+bug/1510388, read 2026-12-30
- https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html, read 2026-12-30
- https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html, read 2026-12-30:
  level, wording, "Second Requirement" of the techniques, the definition of blocks of text
- https://www.w3.org/WAI/WCAG22/Techniques/general/G204, read 2026-12-30
- https://raw.githubusercontent.com/primer/react/main/packages/react/src/Banner/Banner.module.css,
  read 2026-12-30
- https://unpkg.com/@atlaskit/section-message/dist/esm/section-message.compiled.css, read
  2026-12-30
- https://unpkg.com/@uswds/uswds/dist/css/uswds.css, read 2026-12-30: `.usa-alert`
- https://raw.githubusercontent.com/carbon-design-system/carbon/main/packages/styles/scss/components/notification/_inline-notification.scss,
  read 2026-12-30: 608, 736 and 832px by screen
- https://carbondesignsystem.com/components/notification/usage/, read 2026-12-30
- https://unpkg.com/@fluentui/react-message-bar/lib/components/MessageBar/useMessageBarStyles.styles.raw.js,
  read 2026-12-30: `center`, and `start` in `rootMultiline`
- https://developer.mozilla.org/en-US/docs/Web/CSS/text-wrap-style, read 2026-12-30
- https://raw.githubusercontent.com/mdn/browser-compat-data/main/css/properties/text-wrap-style.json,
  read 2026-12-30: which browsers know `pretty`
