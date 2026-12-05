# Research: data table

Date: 2026-12-05. Outward research for a new shared component in `wavingui`.

Method: every fact below was fetched from the web on 2026-12-05 and carries a
source number from the list at the foot. Nothing is recalled from memory. A
point that could not be confirmed from an opened page is written "nicht belegt"
and repeated under "Not verified". The reference set is the one
`docs/research/outward.md` already uses: shadcn/ui, Radix, React Aria, Base UI,
Primer, Carbon, Porsche. No kit was added. The normative side is the WAI-ARIA
Authoring Practices (APG), WCAG 2.2 Understanding documents, MDN and the axe
rule set. Where a kit's rendered documentation could not be read (Primer's React
page, Porsche's component page, Carbon's Storybook), its source code on GitHub
was read instead, and that is said where it matters.

Consumer need (read locally, `WavingPanel/docs/specs/v1.md`): M2 sessions
(device, start, last activity, "end" per row), M5 sites (hostname, kind, state,
last check result, actions in the row, some rows are system entries without
action), M8 audit log (time with zone, actor, address, action, object, result,
newest first). Laptop and phone. The spec names the gap as "Tabelle (auch
Sortieren)".

## Capability table

"table-stakes?" means: a developer who knows these kits expects it in a shared
table component.

| Capability | shadcn/ui | Primer | Carbon | React Aria | Base UI | Radix | Porsche | table-stakes? |
|---|---|---|---|---|---|---|---|---|
| What it is | styled native table parts [1][3]; data table is a guide on TanStack Table, not a component [2] | DataTable, status alpha, import from `experimental` [5][8] | DataTable with toolbar, batch actions, pagination [11][17] | Table with keyboard navigation into cells, selection, sorting [18][19] | no table component [22] | no table in Primitives [23]; Themes has a styled Table [24] | web component table, `role="table"` in shadow DOM [26] | yes |
| Native `<table>` markup | yes, `table`/`thead`/`tbody`/`tfoot`/`tr`/`th`/`td`/`caption` [3] | "rendered as a table, with the required row groupings, header, and cell roles" [7] | `<table>` in a wrapper div [16] | nicht belegt (docs do not name the role) [18][19] | n/a | Themes: yes [24] | ARIA `role="table"` on a div [26] | yes (APG [29]) |
| Accessible name | `TableCaption` [1][3] | `Table.Title` via `aria-labelledby`, title required [7][8] | `aria-label`, `aria-labelledby` or `title` required [13][17] | `aria-label` optional in API [19] | n/a | nicht belegt | `caption` prop (screen reader only) or `slot="caption"` [26] | yes |
| Title and description | caption only [1] | `Table.Title`, `Table.Subtitle` [5][8] | title and description in anatomy [11][16] | no | n/a | no | caption slot [26] | yes |
| Footer | `TableFooter` [1][3] | no named part [8] | pagination bar [11] | `TableFooter` [18] | n/a | nicht belegt | nicht belegt | no |
| Sorting | in the guide, ghost button in header [2] | `sortBy` per column, one column sorted by default [5] | `isSortable`, three states [11][17] | `allowsSorting`, `sortDescriptor` [18] | n/a | nicht belegt | `sort` prop on head cell, button when sortable [27] | yes |
| `aria-sort` | not mentioned [2] | "must be applied" [7] | "matched programmatically using `aria-sort`" [13] | not mentioned [18][19] | n/a | nicht belegt | set on head cell host [27] | yes (APG [29][31]) |
| Row actions | DropdownMenu behind a "more" icon button [2] | one action inline; several in `ActionMenu`, pull out at most 1 [5] | overflow menu per row; under three options inline icon buttons [11] | `onRowAction`, `onCellAction` [18][19] | n/a | nicht belegt | nicht belegt | yes |
| Row selection | in the guide [2] | `Table.RowSelection`, `Table.SelectionHeader` [8] | checkbox multi, radio single [11] | `selectionMode`, `selectionBehavior` [18][20] | n/a | nicht belegt | nicht belegt | yes for data grids, not for plain tables |
| Batch actions | no | `Table.BulkActions` [8] | batch action bar on selection [11] | no | n/a | no | no | only with selection |
| Density | none | condensed, normal, spacious [5] | xs 24, sm 32, md 40, lg 48, xl 64 px [11][12] | none | n/a | Themes size 1 to 3 [24] | `compact` [26] | yes in styled kits |
| Sticky header | none | nicht belegt | `stickyHeader` prop [16] | sticky in example styles [18] | n/a | nicht belegt | `sticky` is for the scroll indicator, experimental [26] | no |
| Pagination | in the guide [2] | `Table.Pagination`, start at 20 rows [6][8] | simple and advanced, at the bottom [11] | load more item, infinite scroll [18] | n/a | nicht belegt | nicht belegt | yes for large sets |
| Empty state | one full width cell "No results." [2]; separate `Empty` component [4] | `Blankslate` in place of the table [6][9] | empty state replaces the table [14] | `renderEmptyState` [18] | n/a | nicht belegt | nicht belegt | yes |
| Loading state | nicht belegt | skeleton, `Table.Skeleton` [6][8] | skeleton, not spinner [11][15] | spinner in empty state or load more item [18] | n/a | nicht belegt | nicht belegt | yes |
| Error state | nicht belegt | `Table.ErrorDialog` with retry [8] | "error management" empty state [14] | nicht belegt | n/a | nicht belegt | nicht belegt | yes |
| Narrow screens | `overflow-x-auto` wrapper [3] | width options, remove columns, scroll horizontally [6]; focusable named wrapper [7] | nicht belegt [11][12][13] | `overflow: auto` container in styles [18] | n/a | nicht belegt | `p-scroller` wrapper [26] | horizontal scroll: yes |
| Column width and alignment | none | grow, growCollapse, auto, px; numbers `align: 'end'` [5] | widths by content [12] | resizing [18] | n/a | Themes `layout` auto or fixed [24] | `layout` auto or fixed [26] | yes |
| Zebra, expandable rows, resizing | no | groups (`Table.Group`) [8] | zebra, expandable rows [11] | resizing, drag and drop [18] | n/a | no | no | no |

## 1. How the kits model a table

**The line between table and grid.** APG: a table "is not an interactive
widget", has no keyboard interaction of its own, and every widget inside it is
a separate tab stop [29]. A grid is a composite widget that "Requires the author
to provide code that manages focus movement inside it", with arrow keys,
Home/End, Ctrl+Home/End, Page Up/Down and a single tab stop [30]. Primer's
guidelines draw the same line in product terms: a DataTable is for comparing
data points across rows and columns; use a list when "rows and columns are only
a means of layout", and a data grid when "the primary purpose is to edit or
otherwise interact with the cells (like a spreadsheet)" [6].

**shadcn/ui.** `Table` is eight styled native parts: `Table`, `TableHeader`,
`TableBody`, `TableFooter`, `TableHead`, `TableRow`, `TableCell`,
`TableCaption` [1]. The source shows `Table` renders a
`div[data-slot=table-container]` with `relative w-full overflow-x-auto` around
the `<table>`, and every other part renders its native element with a
`data-slot` [3]. The page now sits under the Base UI variant, with React Aria and
Radix tabs [1]. The Data Table is deliberately a guide, not a component: "It
doesn't make sense to combine all of these variations into a single component"
[2]. It builds on TanStack Table and covers row actions, pagination, sorting,
filtering, column visibility and row selection [2]. Loading, sticky header,
density and `aria-sort` are not mentioned [2].

**Primer.** DataTable is status alpha, accessibility reviewed 2025-01-08,
imported from `@primer/react/experimental` [8]. Parts from the source docs:
`Table`, `Table.Head`, `Table.Body`, `Table.Row`, `Table.Header`, `Table.Cell`,
`Table.CellPlaceholder`, `Table.Container`, `Table.Title`, `Table.Subtitle`,
`Table.Actions`, `Table.Divider`, `Table.Skeleton`, `Table.Pagination`,
`Table.ErrorDialog`, `Table.Group`, `Table.RowSelection`,
`Table.SelectionHeader`, `Table.BulkActions` [8]. Columns take `field`,
`header`, `rowHeader`, `renderCell`, `width`, `minWidth`, `maxWidth`, `align`,
`sortBy` [5][8]. A sortable table "must have one column sorted by default";
an unsorted column sorts ascending on first click [5]. Density has three
values: condensed, normal (default), spacious [5]. Sticky header: nicht belegt.

**Carbon.** Anatomy: title and description, toolbar, column header, rows,
pagination bar [11]. Five row heights, 24 to 64 px; the header "should always
match the row size of the table" [11][12]. The usage page names md (40 px) as
default [11], the React source defaults `size` to `'lg'` [16]; the two disagree.
Sorting has three states, unsorted arrows show only on hover [11]. Selection by
checkbox (with an indeterminate header box) or radio; a batch action bar
appears on selection and disables row overflow menus while active [11].
Expandable rows and zebra stripes are options [11]. `stickyHeader` keeps "only
data rows" scrolling [16]. The style page says "Tables require three or more
columns" [12].

**React Aria.** Parts: `Table`, `TableHeader`, `Column`, `TableBody`, `Row`,
`Cell`, `TableFooter`, `ResizableTableContainer`, `ColumnResizer`,
`TableLoadMoreItem` [18]. Arrow keys move focus into cells by default;
`keyboardNavigationBehavior="tab"` is for cells with text fields [18][19];
`focusMode` defaults to row [19]. That is grid behaviour, but the pages do not
name the ARIA role: nicht belegt. Sorting through `allowsSorting`,
`sortDescriptor`, `onSortChange`, the app reorders the data itself [18].
Selection modes single and multiple, behaviour toggle (default) or replace; on
touch it is always toggle; with nothing selected a click or Enter runs the row
action [20]. Rows can be links through `href` [18]. Column resizing and drag
and drop are built in [18]. For a list of interactive rows without columns
there is `GridList` [21].

**Base UI.** The component list has 35 entries, none of them a table, data
table or grid [22].

**Radix.** The Primitives packages contain no table or grid [23]. Radix Themes
(the styled layer, not Primitives) has `Table.Root`, `Header`, `Body`, `Row`,
`ColumnHeaderCell`, `RowHeaderCell`, `Cell` on native elements, with `size`
1 to 3, `variant` surface or ghost, `layout` auto or fixed [24]. Sorting,
selection, scroll and states are not mentioned [24].

**Porsche.** The table is a set of web components: `table`, `table-head`,
`table-head-row`, `table-head-cell`, `table-body`, `table-row`, `table-cell`
[28]. `p-table` renders `role="table"` inside a `p-scroller`, takes `caption`
(screen reader only) or a `slot="caption"` (visible), `compact` and `layout`
[26]. A sortable head cell renders a `<button type="button">` with an arrow icon
and sets `aria-sort` on itself; `hideLabel` hides the header text visually when
the column is not sortable [27]. The table re-emits sort clicks as an `update`
event; the app sorts [26]. Keyboard: Tab between sort buttons, Enter or Space
changes direction [25].

## 2. Accessibility as written

**Table or grid.** APG strongly encourages "a native HTML `table` element
whenever possible" [29]. Grid is the pattern when "the tabular information is
editable or interactive", or offers "cell content editing, selection, cut, copy,
and paste" [30]. The trade APG names: a table puts every focusable element in
the tab sequence; a grid gives one tab stop but the author must manage focus
[30]. For a table with many widgets, "replacing the table with a grid can
dramatically reduce the length of the page tab sequence" [29].

**Keyboard.** Table: "Not applicable" [29]. Grid (data grid): arrows move one
cell, Home/End to row start and end, Ctrl+Home/End to first and last cell, Page
Up/Down by an author chosen number of rows, one tab stop [30]. Carbon's table is
a table in APG's sense: sortable headers reached by Tab and sorted with Space or
Enter, controls in cells stay in the tab order [13]. Primer says controls must be
keyboard operable and a horizontally scrolling table "should receive focus, so
that it can be scrolled using the arrow keys" [7].

**WCAG 1.3.1 Info and Relationships** (A): relationships "conveyed through
presentation can be programmatically determined" [34]. Techniques: H51 table
markup, H63 `scope`, H43 `headers`/`id`, H39 `caption`; failures F46 (`th` in
layout tables), F91 (headers not marked up), F90 (wrong `headers`/`id`) [34].
The WAI tutorial: a caption "functions like a heading for a table" and is how
screen reader users identify tables in tables mode [37].

**WCAG 1.4.10 Reflow** (AA): no two-dimensional scrolling at 320 CSS px width
(vertical content) or 256 CSS px height (horizontal content), except "parts of
the content which require two-dimensional layout for usage or meaning" [33].
Note 2 lists "data tables (not individual cells)" among such content and says
"It is acceptable to provide two-dimensional scrolling for such parts of the
content" [33]. Each cell still has to reflow, and "presenting the table in its
own scrollable container" lets the rest of the page reflow [33]. Headings,
search fields and pagination near the table are not excepted [33]. The only
listed failure is F102, content disappearing on reflow [33].

**WCAG 2.5.8 Target Size (Minimum)** (AA): pointer targets at least 24 by 24 CSS
px, except spacing (a 24 px circle centred on each undersized target touches no
other target or circle), equivalent control, inline, user agent control,
essential [35]. The page does not mention tables [35]. This applies to row
action buttons, sort buttons and selection boxes. The kit's skill already sets
"targets are at least 24px".

**Sortable headers and `aria-sort`.** APG table and grid patterns: `aria-sort`
"is set to an appropriate value on the header cell element for the sorted
column or row" [29][30]. The APG sortable table example wraps sortable header
text in a `button`, puts `aria-sort` on the `th`, moves it to the newly sorted
column on change, shows ▲/▼ for direction and ♢ on sortable but unsorted
columns, and appends an off-screen description of the sort buttons to the
caption instead of to each button [31]. Values: `ascending`, `descending`,
`none` (default), `other` [32][36]. MDN: "should only be added to a single table
or grid header at a time" [36]; APG practice: "limited value to applying
`aria-sort` with a value other than `none` to more than one column" [32].
Whether unsorted sortable columns omit the attribute or carry `none`: the APG
example page does not say [31]. Announcing a sort change: Primer asks for
"parity between what can be seen visually when a table is loading or sorting"
[7]; APG and Carbon do not specify an announcement [13][31].

**Rows not in the DOM.** When the DOM holds only part of the data,
`aria-rowcount` gives the total (or `-1` if unknown) and `aria-rowindex` the
position of each present row; inconsistent values can make screen readers
"skip rows or simply stop functioning" [32].

**Scroll region.** The axe rule `scrollable-region-focusable` requires keyboard
access to scrollable content, fixed by "a tabindex of 0 on the scrollable region
or a static element within the region"; it maps to WCAG 2.1.1 and 2.1.3 [38].
Primer: at 320 by 256 CSS px with horizontal scroll, the table "has a wrapper
which can receive focus, and also has an accessible name" [7]. shadcn's wrapper
has no `tabindex` or name [3]; Carbon's wrapper div has no `tabindex` either [16].

## 3. Narrow screens

- **WCAG** allows two-dimensional scrolling for the table itself and asks the
  rest of the page to reflow, best by putting the table in its own scroll
  container [33]. Stacked or linearised tables appear only as advisory
  "Potential future technique" titles ("CSS, Reflowing simple data tables",
  "Alternate view supporting Reflow for otherwise excepted content") [33].
- **Primer** names three tools, in this order: column width options, "Remove
  less important columns", "Scroll horizontally" [6]. Wrapping long content is
  preferred, truncation is "a last resort" [6]. The scroll wrapper must be
  focusable and named, and the table must work at 200% [7].
- **shadcn/ui** wraps every table in `overflow-x-auto` [3]; cells are
  `whitespace-nowrap` [3]. The data table guide hides some pagination and view
  controls below `lg` [2]. No other mobile guidance [2].
- **Porsche** wraps the table in `p-scroller` with a scrollbar and an
  experimental sticky scroll indicator [26]. Whether the scroller is focusable or
  named: nicht belegt.
- **React Aria** example styles put the table in an `overflow: auto` container
  [18]; no written guidance [18].
- **Carbon** has no small screen or horizontal scroll guidance on its usage,
  style or accessibility pages [11][12][13]; the one touch detail is that
  overflow menus stay visible on touch devices [11].
- **Stacking rows into cards:** no reference kit documents it. nicht belegt as
  a kit practice.

## 4. Empty, loading and error states

- **Empty.** Carbon: three kinds, "First time use, no data yet", user action
  (no search or filter results), and error management; a table's empty state
  "would replace the table and the column headers and footer should not be
  present", so a screen reader does not read an empty table first [14]. Primer:
  "Show a `Blankslate` component in place of the table"; empty cells stay blank,
  no "x" or "-" [6]; Blankslate has visual, heading, description, primary and
  secondary action [9]. shadcn: one full width cell "No results." in the guide
  [2], plus a general `Empty` component (media, title, description, content) [4].
  React Aria: `renderEmptyState` on `TableBody` [18]. The kit's own checklist
  already requires the empty state to tell "nothing here yet" from "nothing
  matches" (`docs/rules/ux-review-checklist.md`, line 147 to 148).
- **Loading.** Carbon: skeletons instead of spinners when load time is expected
  [11], skeletons for "data tables and cards", only for a few seconds, a
  progress indicator for longer waits; "A screen reader should notify a user if
  an application is loading" [15]. Primer: skeleton placeholders that "match the
  real content as closely as possible" [6], `Table.Skeleton` with `columns`,
  `rows`, `cellPadding` [8]; "An announcement should not be made if content is
  retrieved before 750ms" [7]. React Aria: a spinner through `renderEmptyState`,
  or `TableLoadMoreItem` with `isLoading` for infinite scroll [18].
- **Error.** Primer: `Table.ErrorDialog` with `title`, message, `onRetry`,
  `onDismiss` [8]. Carbon: the "error management" empty state for permissions,
  system issues or a missing configuration step [14]. shadcn, React Aria,
  Porsche: nicht belegt.

## 5. Row actions and the kit's budgets

- **Presentation.** Primer: a single action goes in a final column whose header
  can be visually hidden but stays available to screen readers; for several
  actions start with an `ActionMenu` and pull out one heavily used action, "Do
  not pull out more than 1 action" [5]. The accessible name of a row action must
  include "some row specific information" [7]. Carbon: every row has an overflow
  menu, under three options they stay inline as icon buttons; menus are visible
  by default, hover-only through `overflowMenuOnHover`, always visible on touch
  [11][16]; the toolbar holds "up to five actions" [11]. shadcn: a ghost icon
  button with screen reader text "Open menu" opens a DropdownMenu with a label,
  separator and items [2]. React Aria: `onRowAction` makes the row itself the
  action target, and with selection on, a click selects once anything is
  selected [19][20].
- **Relation to "action bar: 5 verbs, then overflow".** Carbon's toolbar limit
  of five [11] matches the kit's action bar budget. Carbon's batch bar disables
  row menus while active [11], which matches the kit's single contextual bar.
  Primer's "at most 1 pulled out" [5] and Carbon's "under three inline" [11] are
  per row limits, stricter than five.
- **Relation to "list row: 3 information elements plus 1 exception marker".**
  The kit's budget names a list row. Primer separates a list (rows and columns
  only as layout) from a data table (comparison across columns) [6]; Carbon says
  tables need three or more columns [12]. Counted against the consumer rows: M2
  has 3 information columns plus an action, M5 has 4 plus actions, M8 has 6.
  Whether a table row is a "list row" under `surfaces.md` is not settled by any
  source; by `surfaces.md` itself, going over is a decision (replace, move,
  raise in writing, ask the sponsor), not an append.
- **Rows without actions.** M5 has system entries with no action. Primer leaves
  empty cells blank [6]. No source covers a row whose action column is empty.

## What the first version must have

Ranked. Each item is needed by at least one of M2, M5, M8 or by a WCAG AA
criterion.

1. **Native table semantics.** `table`, `thead`, `tbody`, `tr`, `th` with scope,
   `td`, row header where one column names the row. Evidence: APG prefers native
   tables [29]; WCAG 1.3.1 H51, H63, F91 [34]; shadcn [3], Radix Themes [24] and
   Primer [7] render native tables. None of M2, M5, M8 edits cells, so APG's grid
   condition is not met [30].
2. **An accessible name, visible or not.** Caption or a title referenced by
   `aria-labelledby`. Evidence: H39 [34], WAI tutorial [37], Primer requires a
   title [7], Carbon requires a name [13][17], Porsche `caption` [26].
3. **Its own horizontal scroll container, focusable and named, with the page
   around it reflowing.** Evidence: Reflow Note 2 and scope of exceptions [33];
   Primer [7]; shadcn [3] and Porsche [26] ship a wrapper; axe
   `scrollable-region-focusable` [38]. This is the one narrow screen answer that
   every source supports, and the phone requirement of M2, M5, M8 needs it.
4. **Sortable column headers with a default sort.** A button inside `th`,
   `aria-sort` on the sorted header only, a visible direction mark. Evidence:
   APG example [31], MDN [36], APG practice [32], Primer [5][7], Carbon [11][13],
   Porsche [25][27]. M8 "newest first" is a default sort; the consumer spec asks
   for sorting by name.
5. **Row actions in a final column.** Header text present for screen readers,
   action names that include the row, targets of at least 24 px, an overflow
   menu once there are more than one or two. Evidence: Primer [5][7], Carbon
   [11], shadcn [2], WCAG 2.5.8 [35]. M2 "end" and M5 actions need it.
6. **Empty state that replaces the table and tells "no data yet" from "no
   results".** Evidence: Carbon [14], Primer [6][9], shadcn [2][4], React Aria
   [18], the kit's checklist (line 147 to 148).
7. **Loading state as a skeleton shaped like the table, not announced under
   750 ms.** Evidence: Carbon [11][15], Primer [6][7][8], the kit's checklist.
8. **Error state with a retry.** Evidence: Primer `Table.ErrorDialog` [8],
   Carbon error empty state [14], the kit's checklist.
9. **Column alignment and width options, wrap before truncate.** Numbers aligned
   to the end, grow or auto width, truncation as last resort. Evidence: Primer
   [5][6]; Radix Themes and Porsche `layout` [24][26]. Primer lists width options
   as the first narrow screen tool [6]; M8's time and address columns are where
   it shows.

## What can wait

- **Grid keyboard model** (arrow keys between cells, one tab stop). APG reserves
  it for editable or interactive cells [30]; no consumer row edits cells.
  Revisit if a row carries several controls and the tab sequence gets long [29].
- **Row selection and batch actions.** Built into Primer, Carbon, React Aria
  [8][11][20], but no consumer row selects. The kit already has `Checkbox`,
  `ActionBar` and `FloatingBar`.
- **Pagination.** Primer starts at 20 rows [6], Carbon puts it at the bottom
  [11]; M2 holds a handful of rows and M5 about 31. M8 grows with use, so it is
  the first consumer to need it. When rows leave the DOM, `aria-rowcount` and
  `aria-rowindex` become required [32], and Primer asks for a named pagination
  with `aria-current` and a live region on page change [7].
- **Density options.** Every styled kit has them [5][11][24][26], so they are
  table-stakes, but no consumer row asks for one, and outward.md already places
  density as a root attribute (ranked item 13).
- **Sticky header.** Carbon has it [16], React Aria shows it [18]; only useful
  once a table is longer than a screen, M8 again.
- **Hiding less important columns at narrow widths.** Only Primer names it [6];
  which column goes is a product decision per surface.
- **Stacking rows into cards.** No reference kit documents it; WCAG lists it
  only as a potential future technique [33].
- **Column resizing, drag and drop, expandable rows, groups, zebra stripes,
  infinite scroll.** Present in one or two kits each [8][11][18]; no consumer
  row needs them.
- **Filtering and column visibility.** In the shadcn guide [2] and Carbon
  toolbar [17]; no consumer row asks for them in v1.

## Not verified

- Whether React Aria's Table renders `role="grid"`: its pages describe arrow key
  navigation into cells but name no role [18][19].
- Whether unsorted sortable columns should omit `aria-sort` or carry `none`: the
  APG example does not say [31]; MDN says it is only set on the sorted column
  [36]. The WAI-ARIA 1.2 specification page was opened but the `aria-sort`
  section lay beyond the part that could be read.
- Whether a sort change should be announced through a live region: no source
  requires it; Primer asks only for parity [7].
- Primer DataTable sticky header and responsive behaviour beyond the guidelines:
  the rendered React page could not be read (it returned the site home); facts
  come from `DataTable.docs.json` on GitHub [8].
- Porsche's main table page renders by script and could not be read; facts come
  from its accessibility page [25] and source files [26][27][28]. Whether its
  scroller is focusable and named, its sort cycle, empty and loading states:
  nicht belegt.
- Carbon's default row size: md according to the usage page [11], `'lg'` in the
  React source [16].
- Carbon's overflow menu usage page returned 404; its guidance on menus in
  tables comes only from the data table usage page [11].
- Radix Primitives' documentation index could not be read (`llms.txt` 404); the
  absence of a table rests on the GitHub package listing [23].
- shadcn/ui table loading and error states: nicht belegt.
- Primer's guidance on `ActionMenu` in table rows: the readable part of its
  page [10] only says a menu can be opened from a Button, IconButton or a right
  click on list items, and that the trigger is inactive when the menu has no
  items. Row specific guidance there: nicht belegt.
- Whether a table row counts as a "list row" under the kit's budget: no external
  source decides this.

## Sources

1. shadcn/ui, Table. https://ui.shadcn.com/docs/components/table (served as /docs/components/base/table), read 2026-12-05
2. shadcn/ui, Data Table. https://ui.shadcn.com/docs/components/data-table, read 2026-12-05
3. shadcn/ui source, `table.tsx`. https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/v4/registry/new-york-v4/ui/table.tsx, read 2026-12-05
4. shadcn/ui, Empty. https://ui.shadcn.com/docs/components/empty, read 2026-12-05
5. Primer, Data table. https://primer.style/product/components/data-table/, read 2026-12-05
6. Primer, Data table guidelines. https://primer.style/product/components/data-table/guidelines/, read 2026-12-05
7. Primer, Data table accessibility. https://primer.style/product/components/data-table/accessibility/, read 2026-12-05
8. Primer React source, `DataTable.docs.json`. https://raw.githubusercontent.com/primer/react/main/packages/react/src/DataTable/DataTable.docs.json, read 2026-12-05
9. Primer, Blankslate. https://primer.style/product/components/blankslate/, read 2026-12-05
10. Primer, Action menu. https://primer.style/product/components/action-menu/, read 2026-12-05
11. Carbon, Data table usage. https://carbondesignsystem.com/components/data-table/usage/, read 2026-12-05
12. Carbon, Data table style. https://carbondesignsystem.com/components/data-table/style/, read 2026-12-05
13. Carbon, Data table accessibility. https://carbondesignsystem.com/components/data-table/accessibility/, read 2026-12-05
14. Carbon, Empty states pattern. https://carbondesignsystem.com/patterns/empty-states-pattern/, read 2026-12-05
15. Carbon, Loading pattern. https://carbondesignsystem.com/patterns/loading-pattern/, read 2026-12-05
16. Carbon React source, `Table.tsx`. https://raw.githubusercontent.com/carbon-design-system/carbon/main/packages/react/src/components/DataTable/Table.tsx, read 2026-12-05
17. Carbon React source, `DataTable.mdx`. https://raw.githubusercontent.com/carbon-design-system/carbon/main/packages/react/src/components/DataTable/DataTable.mdx, read 2026-12-05
18. React Aria, Table. https://react-aria.adobe.com/Table, read 2026-12-05
19. React Aria, useTable. https://react-aria.adobe.com/Table/useTable, read 2026-12-05
20. React Aria, Selection. https://react-aria.adobe.com/selection, read 2026-12-05
21. React Aria, GridList. https://react-aria.adobe.com/GridList, read 2026-12-05
22. Base UI, llms.txt component index. https://base-ui.com/llms.txt, read 2026-12-05
23. Radix Primitives, package listing. https://github.com/radix-ui/primitives/tree/main/packages/react, read 2026-12-05
24. Radix Themes, Table. https://www.radix-ui.com/themes/docs/components/table, read 2026-12-05
25. Porsche Design System, Table accessibility. https://designsystem.porsche.com/v3/components/table/accessibility/, read 2026-12-05
26. Porsche Design System source, `table.tsx`. https://raw.githubusercontent.com/porsche-design-system/porsche-design-system/main/packages/components/src/components/table/table/table.tsx, read 2026-12-05
27. Porsche Design System source, `table-head-cell.tsx`. https://raw.githubusercontent.com/porsche-design-system/porsche-design-system/main/packages/components/src/components/table/table-head-cell/table-head-cell.tsx, read 2026-12-05
28. Porsche Design System, table component folder. https://github.com/porsche-design-system/porsche-design-system/tree/main/packages/components/src/components/table, read 2026-12-05
29. W3C WAI, APG Table pattern. https://www.w3.org/WAI/ARIA/apg/patterns/table/, read 2026-12-05
30. W3C WAI, APG Grid pattern. https://www.w3.org/WAI/ARIA/apg/patterns/grid/, read 2026-12-05
31. W3C WAI, APG Sortable Table example. https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/, read 2026-12-05
32. W3C WAI, APG Grid and Table Properties. https://www.w3.org/WAI/ARIA/apg/practices/grid-and-table-properties/, read 2026-12-05
33. W3C, Understanding SC 1.4.10 Reflow. https://www.w3.org/WAI/WCAG22/Understanding/reflow.html, read 2026-12-05
34. W3C, Understanding SC 1.3.1 Info and Relationships. https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html, read 2026-12-05
35. W3C, Understanding SC 2.5.8 Target Size (Minimum). https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html, read 2026-12-05
36. MDN, `aria-sort`. https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-sort, read 2026-12-05
37. W3C WAI, Tables tutorial: Caption and Summary. https://www.w3.org/WAI/tutorials/tables/caption-summary/, read 2026-12-05
38. Deque, axe rule `scrollable-region-focusable`. https://dequeuniversity.com/rules/axe/4.10/scrollable-region-focusable, read 2026-12-05
