# Spec 0007: what WavingPanel v2 needs from the kit

Status: **derived, not separately approved.** The need comes from an approved
consumer specification: WavingPanel `docs/specs/v2.md` (sponsor review:
@SebiShepherd on SebiShepherd/WavingPanel#54), section 5, lists what the kit
lacks and which rows need it: a width per table column (S0, K1, P1), a row with
its status on the right on a phone (R1), a tile with icon, title and state (D1,
Z1), a tile for the kind of a site (K1) and a pager (P1). Two kit findings from
WavingPanel#57 come with it: the badge at 11px and disabled primary buttons
that look like enabled secondary ones. Filed as wavingui#29. The sponsor sees
the result at the acceptance of the WavingPanel packets that use it.

The file list, breadcrumbs and upload (N1) are in the same table of v2 but not
in wavingui#29; they come with the packet that builds N1.

## Rows

| Row | Kit export | What it does | v2 row |
| --- | --- | --- | --- |
| KG1 | `TableColumn.width` | A CSS width per column, set through a `colgroup`. Columns without one share the rest, so a sized column keeps its x position whatever the rows hold and in the empty, loading and error states. | S0, K1, P1 |
| KG2 | `Row` `leading`, `trailing`, `actionAlign` | A kind before the labels, a status at the end of the first line, the action line right aligned below 384px. | R1, K1, S0 |
| KG3 | `Tile layout="entry"`, `tone="danger"` | Icon square centred on title and one state line, the whole tile one link; red title and square for the entry that destroys. | D1, N3 |
| KG4 | `Tile state` | The icon square carries success, warning or danger in its colour, the caller's glyph carries it in its shape. Warning and danger colour the line. | Z1 (option 3) |
| KG5 | `KindTile` | A small tinted square with a glyph or a short word, named by a tooltip and an accessible name, not a control. | K1 |
| KG6 | `Pager`, labels `pagination`, `pagerRange`, `newer`, `older` | "Entries 1 to 50 of N", a step to newer and to older, nothing when there is one page. | P1 |
| KG7 | `Button` disabled | One grey fill for every framed variant when disabled. | WavingPanel#57 |
| KG8 | `Badge` | Stays at 11px, see below. | WavingPanel#57 |

## Decisions

- **Width without `table-layout: fixed` (KG1).** The table keeps automatic
  layout: a column given a width gets it, and the surplus goes to the columns
  without one. A cell wider than its width still widens the column and the
  table scrolls in its region (0002, TB3), so nothing is cut. A fixed layout
  would hold the widths even then and clip or overlap the cell. The gallery
  check measures the Status header in three tables (short names, long names,
  empty) and the last action button in every row, and fails without widths
  (Status then started at 548, 664 and 713px, measured 2026-12-14).
- **The trailing status stays on the first line (KG2)** as long as the
  longest word of the labels leaves room beside it. A hostname is neither cut
  nor broken mid word (v2 R1), so when it does not fit, the status moves to
  the next line, still at the right. Leading and trailing are centred on the
  first line of the labels. `actionAlign` defaults to `start`, so Hikaru's
  sessions and passkeys keep their action line where it is. v2 R1 draws the
  status on its own line under the address ("Variante A"); that is `detail`,
  and the gallery shows both.
- **In a wide list the status moves with the number of actions (KG2).** A
  screen whose status must line up across rows uses a table with widths
  (KG1), as WavingPanel does at the laptop width.
- **`entry` is a third layout (KG3), not a change to `row`.** Search hits keep
  their icon at the top beside a two line snippet; centring it there would
  float it. Entry tiles have one short line, so the icon centres on it, as in
  `v2-detail-1280.png`.
- **Danger tone and state are two props (KG3, KG4).** The red entry is a
  destructive action: its title is red and its line stays quiet. A danger
  state is a reading: the title stays the title, the line says what is wrong
  in red. The glyph is the caller's, so the state never rests on colour alone
  (v2 Z1, [P17] [P32]).
- **The kind tile is an image, not a control (KG5).** `role="img"` with the
  kind as its name, no tab stop, no hover, nothing on a press (v2 K1). The
  tooltip is the kit's, so it shows on hover only; on touch the kind is read
  by assistive technology and seen as the glyph. Its tint is what tells it
  from the bare icon buttons in the same row (v2 K1, `Erfindung:` the tint).
- **The pager disables a step that leads nowhere (KG6)** rather than hiding
  it: v2 P1 asks for "Ältere ist dort aus" on the last page, and a hidden
  button would move the other one. The kit's strings are English; a product
  passes its words and its number format through `LabelsProvider`. The range
  is a polite live region, so a screen reader hears where a step landed.
- **Disabled is its own look (KG7).** Every framed variant takes the `border`
  colour as its fill and `subtle` as its ink; the secondary frame is the same
  colour and disappears into it. Carbon gives its filled buttons one
  `$button-disabled` fill and one disabled ink whatever the variant, and that
  fill is the same grey as its disabled border (Carbon, Button style and Color
  tokens). Before, a disabled button dropped its fill and drew the secondary
  frame, which is what WavingPanel#57 saw. The ink is 3.97:1 light and 3.94:1
  dark on the fill; WCAG 1.4.3 sets no contrast requirement for an inactive
  control (Understanding 1.4.3), so a readable label is a choice. The weight
  stays the variant's, so a button keeps its width when it is enabled. Ghost
  stays bare.
- **The badge stays at 11px (KG8).** The kit had no recorded reason: 11px is
  the smallest step of Hikaru's type (Hikaru `01-tokens-and-primitives.md`,
  "11px uppercase labels"). A source for a floor: Apple gives 11pt as the
  minimum text size on iOS and iPadOS and 10pt on macOS (Human Interface
  Guidelines, Typography). WCAG sets no minimum size, only that text resizes
  to 200% (Understanding 1.4.4). Carbon's tag is 12px, a house choice, not a
  floor. 11px meets the floors we found, so raising it would be taste, which
  wavingui#29 rules out. The badge is semibold and written in sentence case by
  the caller; the kit never uppercases it.

## Not in this change

- Row action buttons at 44px on a phone (v2 R1). `IconButton` is 36px; the
  product sizes its row actions until a second consumer needs the same.
- The file list, breadcrumbs and upload (v2 N1).
- Moving the dash gate in `tools/check-ui-text.mjs` to kagami (wavingui#29,
  last item). It waits for the kagami gate (kagami#140); the kit removes its
  copy after that.
- A disabled ghost button still differs from an enabled one only by its ink.
  No finding names it yet.

## Reference

- WavingPanel `docs/specs/v2.md`, sections D1, S0, K1, R1, Z1, P1 and 5, and the mockups `v2-sites-1280.png`, `v2-sites-390.png`, `v2-detail-1280.png`, `v2-detail-390.png`, `v2-cert-variants-1280.png`, `v2-log-1280.png`, read 2026-12-14
- Apple, Human Interface Guidelines, Typography: https://developer.apple.com/design/human-interface-guidelines/typography, read 2026-12-14
- Carbon, Tag style: https://carbondesignsystem.com/components/tag/style/, read 2026-12-14
- Carbon, Button style: https://carbondesignsystem.com/components/button/style/, read 2026-12-14
- Carbon, Color tokens: https://carbondesignsystem.com/elements/color/tokens/, read 2026-12-14
- W3C, Understanding SC 1.4.3 Contrast (Minimum): https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html, read 2026-12-14
- W3C, Understanding SC 1.4.4 Resize Text: https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html, read 2026-12-14
