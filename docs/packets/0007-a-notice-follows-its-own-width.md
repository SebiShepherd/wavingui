# Packet 0007: a notice follows its own width, and its button is seen as one

- Status: **awaiting acceptance**
- Started: 2026-12-30T00:15:00+01:00
- Issue: #80
- Appetite: **sitting**

## Brief

- Objective: the words of a notice use the room of the box, in every width and with
  buttons whose labels are long; words and buttons stand on one middle; an enabled
  secondary button is not taken for a disabled one
- Output: `src/Notice.tsx`, `src/Button.tsx`, `gallery/Gallery.tsx`,
  `e2e/alignment.spec.ts`, `docs/specs/0009-field-spacing.md`
- Tools: the browser tests and the drawn examples
- Boundaries: the narrow box stays as this packet drew it first. The other buttons do
  not change, neither do the pills of the action bar, which have an ink of their own. No
  version, and no change in a product
- Sources: <https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html> (read 2026-12-30),
  <https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries> (read 2026-12-30),
  and `docs/research/notice-action.md`

## What the sponsor said, 2026-12-30

On the first version of this packet, which only moved the buttons in a narrow box:

- "Die blaue Meldung oben hat gar keine Knöpfe. Warum wird ihre Breite trotzdem
  eingeschränkt?" (It has no buttons, so why is its width limited?)
- "Text niedriger als mittig, Buttons rechts höher als mittig. [...] Kann ich so nicht
  freigeben." (Text under the middle, buttons over it. I cannot approve that.)
- On the four buttons of #79: D.

So the packet grew by these three, to be judged in one go.

## Reference

- MDN on container queries: they "enable you to apply styles to an element based on
  certain attributes of its container"
  (<https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries>, read 2026-12-30)
- The kit does so already in `Breadcrumb`, `SettingsCard`, `FileList` and the
  floating bar.
- Fluent 2: "reflow after the second line pushes a message bar's actions below the
  body"
  (<https://fluent2.microsoft.design/components/web/react/core/messagebar/usage>, read 2026-12-30)
- Width: Primer, Atlassian and USWDS set none on the words of a message, Carbon ends
  the whole box at 832px. WCAG 1.4.8 is level AAA and settled by a text that follows
  the window (technique G204)
  (<https://www.w3.org/WAI/WCAG22/Techniques/general/G204>, read 2026-12-30)
- Button: Primer, Polaris and Fluent give the framed button in a message the ink of the
  text.

All of it with its places in `docs/research/notice-action.md`.

## Measured, before and after

In a window of 1280px.

| Box | Buttons | What | Before (`main`) | After |
| --- | --- | --- | --- | --- |
| 320px | one, a long label | width of the words | 69px | 268px, buttons under them |
| 320px | two long labels, 23 and 24 characters | width of the words | 0px, the first button over them | 268px, buttons under them |
| 1080px | none | width the words may take | 495px | the whole box |
| 1080px | one | middle of the words to middle of the button, two lines | 10px | 0px |
| 1080px | one | the same, three lines after, five before | 40px | 0px |

- The buttons go beside the words from 32rem of room inside the box, and take half of
  it at most. Half of 32rem holds a label of about 30 characters.
- A last line of one word: 80 of 497 cases without `text-pretty`, none with it (five
  messages in boxes of 260 to 1080px, Chromium).
- The ink of the secondary button against that of a disabled one: 1.34 before and 3.40
  after in the light theme, 1.51 and 3.02 in the dark one.

## Done when

- [x] gate: check-packet-done
- [x] test: npm run check
- [x] test: npm run e2e
- [ ] human: as sponsor, on `gallery`, section "Notices", reads the invented sample texts in their state; they reach no product
