# Packet 0009: every light button looks like Button

- Status: **awaiting acceptance**
- Started: 2026-12-31T04:16:00+01:00
- Issue: n/a, seen in a product that took v0.13.0
- Appetite: **sitting**

## Brief

- Objective: a light button has the dark ink and the visible frame the sponsor chose
  on 2026-12-30 wherever the kit draws one, the action bar included
- Output: `src/Button.tsx` (the look apart from the measures), `src/ActionBar.tsx`,
  `src/HexColorPicker.tsx`, the gallery's own buttons, a browser test
- Tools: the browser tests and the drawn examples
- Boundaries: the measures of the bar stay, but for the oval below. Filter pills do not change: they show
  whether a filter is set, and grey is their resting state. No version, and no change
  in a product
- Sources: n/a, the look and its sources are packet 0007 and `docs/research/notice-action.md`

## What was wrong

Packet 0007 left the action bar out, "neither do the pills of the action bar, which have
an ink of their own". That was the reading of the packet's author and not the sponsor's: he chose the look
for all light buttons. The bar had a copy of the old look in place of `Button`, so
it did not follow, and "Move or copy" stood pale beside "Delete".

## Every button the kit draws without `Button`

| Where | What it was | Now |
| --- | --- | --- |
| `ActionBar`, a verb | copy of the old light look | `Button`'s look, the bar's measures |
| `ActionBar`, the verb that destroys | copy of `danger` | `Button`'s look, no visible change |
| `HexColorPicker`, "No colour" | a smaller grey button with other corners | `Button` |
| `HexColorPicker`, "Done" | copy of `primary` | `Button`, no visible change |
| gallery, the buttons that raise a toast | filter pills used as buttons | `Button` |
| gallery, the four signs under "Tooltip" | grey glyph in a pale frame | `Button`'s look |
| `SplitButton`, `Toast`, menus, tabs of `Workspace`, `CopyField` | not light buttons | unchanged |

A disabled verb of the bar takes the grey fill of a disabled `Button`; it was dimmed.
It still names itself on hover where only its glyph is shown.

## Reference

- The look is the one the sponsor chose for the light button on 2026-12-30, built in
  packet 0007. Its sources, among them the variants and inks of Primer, Polaris and Fluent,
  are read and dated in `docs/research/notice-action.md`
  (<https://raw.githubusercontent.com/primer/react/main/packages/react/src/Banner/Banner.tsx>, read 2026-12-30)

## Measured, before and after

| What | Before | After |
| --- | --- | --- |
| ink of a verb, light | `#5f5a52` | `#1a1a18`, the ink of the text |
| frame of a verb, light | `#e6e2db` | `#b3aea5` |
| weight | 400 | 500 |
| width of "Move or copy" | 133px | 135px |
| width of the bar in the gallery, with three verbs | 457px | 460px |
| a glyph in a bar whose pane is under 280px | 28 by 32px, an oval | 28 by 28px, a circle |

On a phone, where the bar shows glyphs alone, no width changes. The oval was there before,
and the stronger frame made it plain: the bar's fixed height beat the one that belongs
to the square.

## Done when

- [x] gate: check-packet-done
- [x] test: npm run check
- [x] test: npm run e2e
- [ ] human: as sponsor, on `gallery`, section "Files" with two entries selected, reads the text on the buttons in the bar, made up and in no product
