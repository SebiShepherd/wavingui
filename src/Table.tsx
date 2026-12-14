import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import { useId, useMemo, useState, type ReactNode } from 'react';
import { useLabels } from './labels';
import { SkeletonBar, useDelayedFlag } from './Skeleton';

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
  readonly defaultSort?: { readonly key: string; readonly direction: SortDirection };
  /** True while the rows are on their way. Shows table-shaped rows after a delay. */
  readonly loading?: boolean;
  /** Replaces the body when loading failed. The product supplies words and a retry. */
  readonly error?: ReactNode;
  /** Replaces the body when there are no rows. The product says which kind of empty. */
  readonly empty: ReactNode;
  readonly className?: string;
}

const CELL = 'px-4 py-3 align-middle';
const alignClass = (align: 'start' | 'end' | undefined) => (align === 'end' ? 'text-end' : 'text-start');

export function Table<Row>({
  label,
  captionVisible = false,
  columns,
  rows,
  rowKey,
  defaultSort,
  loading = false,
  error,
  empty,
  className,
}: TableProps<Row>) {
  const captionId = useId();
  const labels = useLabels();
  const [sort, setSort] = useState(defaultSort);
  const showSkeleton = useDelayedFlag(loading);

  const sorted = useMemo(() => {
    const column = sort && columns.find((c) => c.key === sort.key);
    if (!sort || !column?.sort) return rows;
    const compare = column.sort;
    const factor = sort.direction === 'ascending' ? 1 : -1;
    return [...rows].sort((a, b) => factor * compare(a, b));
  }, [rows, columns, sort]);

  const toggle = (key: string) =>
    setSort((current) =>
      current?.key === key
        ? { key, direction: current.direction === 'ascending' ? 'descending' : 'ascending' }
        : { key, direction: 'ascending' },
    );

  // One row spanning every column, for the states that replace the body (TB6).
  const replace = (content: ReactNode, role?: 'alert' | 'status') => (
    <tr>
      <td colSpan={columns.length} className="px-4 py-10 text-center text-muted">
        <div role={role}>{content}</div>
      </td>
    </tr>
  );

  let body: ReactNode;
  if (error) body = replace(error, 'alert');
  else if (loading)
    body = showSkeleton
      ? Array.from({ length: 3 }, (_, index) => (
          <tr key={index} className="border-t border-border" aria-hidden>
            {columns.map((column, at) => (
              <td key={column.key} className={CELL}>
                <SkeletonBar width={at === 0 ? 'w-3/5' : 'w-4/5'} delay={at * 150} />
              </td>
            ))}
          </tr>
        ))
      : null;
  else if (sorted.length === 0) body = replace(empty);
  else
    body = sorted.map((row) => (
      <tr key={rowKey(row)} className="border-t border-border">
        {columns.map((column) => {
          const Cell = column.rowHeader ? 'th' : 'td';
          return (
            <Cell
              key={column.key}
              scope={column.rowHeader ? 'row' : undefined}
              className={`${CELL} ${alignClass(column.align)} font-normal ${column.wrap ? 'break-words' : 'whitespace-nowrap'}`}
            >
              {column.align === 'end' ? <div className="flex justify-end">{column.cell(row)}</div> : column.cell(row)}
            </Cell>
          );
        })}
      </tr>
    ));

  return (
    <div
      role="region"
      aria-labelledby={captionId}
      aria-busy={loading || undefined}
      // Focusable so a keyboard can scroll it when it is wider than the screen.
      tabIndex={0}
      // `relative`: the visually hidden header text is absolutely positioned and
      // would otherwise escape the scroller and widen the page.
      className={`relative overflow-x-auto rounded-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${className ?? ''}`}
    >
      <table className="w-full border-collapse text-[14px] text-fg">
        <caption
          id={captionId}
          className={captionVisible ? 'px-4 pb-2 text-start text-[15px] font-semibold' : 'sr-only'}
        >
          {label}
          {loading && showSkeleton ? <span className="sr-only">, {labels.loading}</span> : null}
        </caption>
        {/* Only when a width is set: a colgroup changes nothing for a table
            whose columns all size to their content. */}
        {columns.some((column) => column.width) && (
          <colgroup>
            {columns.map((column) => (
              <col key={column.key} style={column.width ? { width: column.width } : undefined} />
            ))}
          </colgroup>
        )}
        <thead>
          <tr>
            {columns.map((column) => {
              const active = sort?.key === column.key ? sort.direction : undefined;
              const Mark = active === 'ascending' ? ArrowUp : active === 'descending' ? ArrowDown : ChevronsUpDown;
              return (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={active}
                  className={`px-4 py-2 text-[12px] font-medium whitespace-nowrap text-muted ${alignClass(column.align)}`}
                >
                  {column.headerHidden ? (
                    <span className="sr-only">{column.header}</span>
                  ) : column.sort ? (
                    <button
                      type="button"
                      onClick={() => toggle(column.key)}
                      className="inline-flex min-h-6 items-center gap-1 rounded hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      {column.header}
                      <Mark aria-hidden size={14} className={active ? 'text-fg' : 'opacity-60'} />
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>{body}</tbody>
      </table>
    </div>
  );
}
