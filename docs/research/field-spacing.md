# Research: distance between label, field and hint, and the scrim

## Question

What do published design systems and guidelines say about the distance from a
label to its field, from a field to its hint or error, between fields, and from
the text of a dialog to a field in it? How do these distances relate to the line
height of the text? And what do they paint behind a dialog in a light and in a
dark theme?

## Would overturn

1. The systems put a label closer to its field than the label's own lines stand
   apart. Then the sponsor's observation (2026-12-27: the distance under the
   words is smaller than the distance between their lines) names a common
   practice and not a fault.
2. The systems lighten the page behind a dialog in the dark theme. Then the
   scrim of the kit is a choice others share.

Method: every value was read on 2026-12-27 from the page or the source file
named at the foot, none from memory. Where a documentation page draws itself
with scripts, the published source was read instead. The column "painted" is a
measurement: `e2e/field-gaps.ts` run in Chromium over the system's own live
example. It gives the distance from the last baseline of the label to the edge
of the field, and beside it the distance from one baseline of the label to the
capitals of its next line. Those metrics come in whole pixels at this scale, so
one pixel either way is noise.

## Values

| System | Label to field | Field to hint or error | Field to next field | Painted: label to field / line gap |
|---|---|---|---|---|
| GOV.UK Frontend [1][2] | 5px (`govuk-spacing(1)`, label `display: block`) | hint and error stand above the field, 10px and 15px from it | 20px on a phone, 30px from tablet | 11 / 11 |
| USWDS [3][4][5] | 8px, a margin above the input (docs example, computed) | hint above the field | 24px (`units(3)`) | 13 / 10 |
| IBM Carbon [6][7][8] | 8px (`$spacing-03`) | 4px (`$spacing-02`) | 32px on a page, 24px "or even 16px" in side panels and modals | 12 / 8 |
| Atlassian [9] | 4px (`space.050`, label `inline-block`) | 4px | 8px | 8 / 7 |
| GitHub Primer [10] | 4px (`base-size-4`) | 4px | nicht belegt | 10 / 11 |
| Shopify Polaris [11][12] | 4px (`space-100`) | 4px | 16px (`gap="400"`) | not reachable |
| Material 3, material-web [13] | label inside the field | 4px (`supporting-text-top-space`) | nicht belegt | n/a |
| Apple HIG [14] | no value: "leave enough space between them so people can easily see which input field belongs with each introductory label" | no value | no value | n/a |

A distance from dialog text to a field of its own is documented by none of them.
Carbon says only that fields in a modal may stand closer than on a page [8].

## What the numbers mean against the line height

- **The label is not closer to the field than its own lines are to each other**
  in four of the five systems that could be measured. Primer is one pixel under,
  which is within the noise. So overturn criterion 1 is not met.
- The systems with 4px reach it because the label's line height adds to it: the
  line box ends some pixels under the baseline. The systems with 8px clear it
  with room (13 to 10, 12 to 8).
- NN/g gives the other bound: "a minimal amount of spacing between a top-aligned
  label and its corresponding form field makes that relationship apparent
  compared to a larger margin before the next label-field pair" [15], and "Place
  the label closer to the associated text field than to other text fields" [16].
  Every system above holds it: between fields there is at least twice the
  distance of the label.
- WCAG 1.4.12 sets no distance for labels. It asks that nothing is lost when a
  reader sets line height to 1.5 times the font size, paragraph spacing to 2
  times, letters to 0.12 and words to 0.16 [17]. A label therefore has to be free
  to grow and wrap, and a fixed height around it is wrong.

## Where they disagree

- **4 or 8px under the label.** Atlassian, Primer and Polaris 4, GOV.UK 5, Carbon
  and USWDS 8.
- **The place of hint and error.** GOV.UK and USWDS above the field, all others
  under it. Under the field they agree on 4px.
- **Between fields** 8px (Atlassian) to 32px (Carbon, on a page).
- **Who carries the distance.** GOV.UK, Carbon, Atlassian and Polaris the label,
  USWDS the input, Primer the wrapper. In each the component sets it, never the
  person who writes the form.

## Scrim

| System | Light theme | Dark theme |
|---|---|---|
| IBM Carbon [18] | black 60% | black 60% |
| Atlassian [19] | `#050C1F` 46% | `#101214` 60% |
| Material 3, material-web [20] | black 32% | black 32% |
| Shopify Polaris [12] | black 71% (token) | no dark theme read |
| USWDS [21] | black 70% | no dark theme |
| GitHub Primer [22] | `#c8d1da` 40% | `#212830` 40% |

- Five of six use black or almost black, whatever the theme. None derives the
  scrim from the text colour. Overturn criterion 2 is met by one: Primer's grey
  is lighter than its dark page (`#0d1117`) and lifts it a little. It is grey in
  the light theme as well, a veil and not a shadow, and it is the exception.
- Where the two themes differ, the dark one is stronger (Atlassian 46 to 60%).

## Not verified

- Polaris live: its Storybook host does not resolve, so only its source counts.
- Refactoring UI names a chapter "Avoid ambiguous spacing" [23]. The text is
  sold, not published, and was not read.
- Apple publishes no value for the dimming behind a sheet or alert on the pages
  read.
- The font of each live example was whatever the page loaded; a system font can
  move the painted columns by a pixel.

## Sources

All read 2026-12-27.

1. https://raw.githubusercontent.com/alphagov/govuk-frontend/main/packages/govuk-frontend/src/govuk/components/label/_mixin.scss and, beside it, `hint/_mixin.scss`, `error-message/_mixin.scss`
2. https://raw.githubusercontent.com/alphagov/govuk-frontend/main/packages/govuk-frontend/src/govuk/settings/_spacing.scss and `objects/_form-group.mixin.scss`; live https://design-system.service.gov.uk/components/date-input/default/index.html
3. https://raw.githubusercontent.com/uswds/uswds/develop/packages/uswds-core/src/styles/mixins/helpers/add-label-styles.scss
4. https://raw.githubusercontent.com/uswds/uswds/develop/packages/usa-form-group/src/styles/_usa-form-group.scss
5. https://designsystem.digital.gov/components/text-input/
6. https://carbondesignsystem.com/components/text-input/style/ ("Structure and spacing measurements for default text input")
7. https://raw.githubusercontent.com/carbon-design-system/carbon/main/packages/styles/scss/components/form/_form.scss
8. https://carbondesignsystem.com/patterns/forms-pattern/ ("Spacing", "Form context")
9. https://unpkg.com/@atlaskit/form@18.3.9/dist/es2019/label.compiled.css, `message.compiled.css`, `field.compiled.css`
10. https://raw.githubusercontent.com/primer/react/main/packages/react/src/FormControl/FormControl.module.css
11. https://raw.githubusercontent.com/Shopify/polaris/main/polaris-react/src/components/Labelled/Labelled.module.css and `FormLayout/FormLayout.tsx`
12. https://unpkg.com/@shopify/polaris-tokens@9.4.2/dist/css/styles.css
13. https://raw.githubusercontent.com/material-components/material-web/main/tokens/_md-comp-outlined-field.scss
14. https://developer.apple.com/design/human-interface-guidelines/text-fields
15. https://www.nngroup.com/articles/gestalt-proximity/
16. https://www.nngroup.com/articles/form-design-white-space/
17. https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html
18. https://unpkg.com/@carbon/themes@11.88.0/es/index.js (`overlay` in all four themes)
19. https://unpkg.com/@atlaskit/tokens@20.17.0/dist/es2019/artifacts/themes/atlassian-light.js and `atlassian-dark.js` (`--ds-blanket`)
20. https://raw.githubusercontent.com/material-components/material-web/main/dialog/internal/_dialog.scss and `tokens/versions/v0_192/_md-sys-color.scss`
21. https://raw.githubusercontent.com/uswds/uswds/develop/packages/usa-modal/src/styles/_usa-modal.scss
22. https://unpkg.com/@primer/primitives@11.10.1/dist/css/functional/themes/light.css and `dark.css` (`--overlay-backdrop-bgColor`)
23. https://refactoringui.com/ (table of contents)
