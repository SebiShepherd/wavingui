import { type ReactNode } from 'react';
/**
 * A data table: rows of records read across and compared down.
 *
 * Native table markup, not the grid pattern. The APG prefers a native table
 * whenever no cell is edited, and the screens this exists for only read and
 * act on whole rows (spec 0002, TB1). The table scrolls sideways inside its own
 * named region, because data tables are the content WCAG Reflow allows to
 * scroll in two dimensions, and the page around it still reflows (TB3).
 *
 * Inside a grid or flex item, give the item `min-w-0`: an item is as wide as
 * its content by default, so the table would widen the page instead of
 * scrolling.
 */
export type SortDirection = 'ascending' | 'descending';
export interface TableColumn<Row> {
    /** Stable id, used for the sort state. */
    readonly key: string;
    readonly header: string;
    readonly cell: (row: Row) => ReactNode;
    /** Present means sortable. Compare as for ascending order. */
    readonly sort?: (a: Row, b: Row) => number;
    /** `end` for numbers and actions. */
    readonly align?: 'start' | 'end';
    /** The column that names the row; rendered as a row header. */
    readonly rowHeader?: boolean;
    /** Read by assistive technology, not shown: the column of row actions (TB5). */
    readonly headerHidden?: boolean;
    /**
     * Let the cell wrap. Off by default: values such as dates and hostnames stay
     * whole and the table scrolls sideways instead (TB3, TB7). On for free text.
     */
    readonly wrap?: boolean;
    /**
     * A CSS width for the column (`'7rem'`, `'20%'`). Columns without one share
     * what is left, so a column given a width keeps its x position whatever the
     * rows hold and whether the body shows rows, skeletons, empty or an error
     * (WavingPanel v2, S0, K1, P1). Content wider than the width still widens
     * the column and the table scrolls, as TB3 asks; nothing is cut.
     */
    readonly width?: string;
}
interface TableProps<Row> {
    /** The table's name. Becomes its caption and the scroll region's name. */
    readonly label: string;
    /** Show the caption. Off by default: the page heading usually says it. */
    readonly captionVisible?: boolean;
    readonly columns: readonly TableColumn<Row>[];
    readonly rows: readonly Row[];
    readonly rowKey: (row: Row) => string;
    readonly defaultSort?: {
        readonly key: string;
        readonly direction: SortDirection;
    };
    /** True while the rows are on their way. Shows table-shaped rows after a delay. */
    readonly loading?: boolean;
    /** Replaces the body when loading failed. The product supplies words and a retry. */
    readonly error?: ReactNode;
    /** Replaces the body when there are no rows. The product says which kind of empty. */
    readonly empty: ReactNode;
    readonly className?: string;
}
export declare function Table<Row>({ label, captionVisible, columns, rows, rowKey, defaultSort, loading, error, empty, className, }: TableProps<Row>): import("react").JSX.Element;
export {};
