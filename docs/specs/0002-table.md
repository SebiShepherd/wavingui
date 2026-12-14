# Spec 0002: the data table

Status: **derived, not separately approved.** The need comes from an approved
consumer specification: WavingPanel `docs/specs/v1.md` (sponsor review:
@SebiShepherd on SebiShepherd/WavingPanel#5), section 9, names a table as
missing from the kit and needed by its rows M2, M5 and M8, and says a shared
component belongs in the kit, not in the product. This document fixes what the
first version contains, from [`../research/table.md`](../research/table.md)
(read 2026-12-05). The sponsor sees it at the acceptance of WavingPanel AP1.

## What the first version contains

Every row traces to the research list "What the first version must have".

| Row | Capability | Evidence |
| --- | --- | --- |
| TB1 | Native table markup: `table`, `thead`, `tbody`, `th` with `scope`, a row header column. Not the grid pattern: no cell is edited. | must-have 1 |
| TB2 | An accessible name from a `caption`, visually hidden by default because the page heading usually says it already. | must-have 2 |
| TB3 | The table scrolls horizontally inside its own region, which takes focus and carries the table's name; the page around it reflows. | must-have 3 |
| TB4 | Sortable columns: a button in the header, `aria-sort` only on the sorted column, a visible direction mark, a default sort. Sorting is done by the kit on the rows it is given. | must-have 4 |
| TB5 | A column whose header is read but not shown, for row actions. Actions are the product's own controls. | must-have 5 |
| TB6 | Empty, loading and error states that replace the table body; the product supplies the words, so it can tell "nothing yet" from "no results". Loading shows rows shaped like the table after the kit's usual delay. | must-haves 6 to 8 |
| TB7 | Column alignment to the start or the end. Cells keep their value whole by default and the table scrolls instead; a column marked for free text wraps, and nothing truncates. | must-have 9; keeping dates and hostnames whole is this kit's own choice, after a date broke at its hyphen at 320px |

## Not in the first version

Grid keyboard navigation, selection and batch actions, pagination, density,
sticky header, hidden columns, rows stacked as cards, resizing, expandable rows
and filtering. Each is listed under "What can wait" in the research with its
reason. Pagination is the first one a consumer will need (WavingPanel M8).

## Open

Whether a table row counts as a "list row" under the budget in
`docs/rules/surfaces.md` is not decided here. No source answers it
(research, "Findings"). The consumer decides it in the surface file of each
screen that uses a table.

## Changed in v0.7.0

A column takes an optional `width` (spec 0007, KG1, from WavingPanel v2 S0, K1
and P1). Sized columns keep their x position across rows and states; the table
keeps its automatic layout, so TB3 and TB7 hold: a wider cell widens its column
and the table scrolls, nothing truncates.
