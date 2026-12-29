import { File, Folder } from 'lucide-react';
import { useEffect, useRef, type ChangeEvent, type ReactNode } from 'react';
import { Checkbox } from './Checkbox';
import { useLabels } from './labels';
import { useLink } from './link';
import { useAnyModalOpen } from './modal';
import { SkeletonBar, useDelayedFlag } from './Skeleton';
import { KindTile } from './Tile';
import { softBreaks } from './Toast';

/**
 * The entries of one folder: kind, name, size, last change and the entry's
 * own actions.
 *
 * A list, not a `Table`: a table scrolls sideways on a phone, and a row here
 * has to fit 390px with its actions. From a container of 42rem the entries
 * line up in columns (one grid, each row a subgrid, so a long name or a
 * missing size moves nothing; the first column is `auto`, because a row's own
 * padding comes out of its edge columns and a fixed one would not grow for
 * it); below it a row is the phone row of WavingPanel
 * v2 R1: kind and name on the first line, size and date under the name, the
 * actions under those, all indented on the name. Size and date carry their
 * names for a screen reader, so they never run together.
 *
 * The product sorts, formats size and date in its own language, and brings
 * the actions (`IconButton`s named after the entry, at most four). Loading,
 * error and empty replace the list, as in `Table`.
 *
 * With `selection` every entry has a box in front, always there, and one for
 * all of them stands above. Shift takes everything since the last box, Escape
 * puts the selection down. The name still opens the entry: only the box
 * selects. While something is selected the entries' own actions are switched
 * off at their place, because beside a bar over several they read as its
 * buttons (Carbon, data table, batch actions). The product shows that bar
 * (`ActionBar`) and leaves room for it under the list.
 */
export interface FileEntry {
  readonly key: string;
  readonly name: string;
  readonly kind: 'folder' | 'file';
  /** A folder opens with it; a file may open or download with it. Without it the name is text. */
  readonly href?: string;
  /** Formatted by the product, e.g. `12.4 KB`. Folders usually have none. */
  readonly size?: string;
  readonly modified?: ReactNode;
  readonly actions?: ReactNode;
  /** `false` for an entry nothing can be done with, such as a link: it has no box, and "select all" leaves it out. */
  readonly selectable?: boolean;
}

export interface FileSelection {
  /** The keys of the selected entries. */
  readonly keys: ReadonlySet<string>;
  readonly onChange: (keys: ReadonlySet<string>) => void;
}

interface FileListProps {
  /** The list's accessible name, e.g. the folder's path. */
  readonly label: string;
  readonly entries: readonly FileEntry[];
  /** True while the entries are on their way. Shows list-shaped rows after a delay. */
  readonly loading?: boolean;
  /** Replaces the list when loading failed. The product supplies words and a retry. */
  readonly error?: ReactNode;
  /** Replaces the list when the folder is empty. The product says what to do next. */
  readonly empty: ReactNode;
  /** Boxes to select several. Without it the list has none. */
  readonly selection?: FileSelection | undefined;
}

const STATE = 'px-4 py-10 text-center text-sm text-muted';
const AREA = {
  box: '[grid-area:box] @2xl:[grid-area:auto]',
  icon: '[grid-area:icon] @2xl:[grid-area:auto]',
  name: '[grid-area:name] @2xl:[grid-area:auto]',
  meta: '[grid-area:meta] @2xl:contents',
  actions: '[grid-area:actions] @2xl:[grid-area:auto]',
};

/** Two sets each, never a base plus an override (`field.ts`). */
const COLUMNS = {
  plain: '@2xl:grid-cols-[auto_minmax(0,1fr)_auto_auto_auto]',
  boxed: '@2xl:grid-cols-[auto_auto_minmax(0,1fr)_auto_auto_auto]',
};
const ROW = {
  plain: "grid-cols-[2rem_minmax(0,1fr)] [grid-template-areas:'icon_name'_'._meta'_'._actions']",
  boxed: "grid-cols-[1rem_2rem_minmax(0,1fr)] [grid-template-areas:'box_icon_name'_'._._meta'_'._._actions']",
};
/** The box is 16px, what a finger has to hit 44 (WCAG 2.5.5): the room around it belongs to it. */
const BOX =
  'flex h-8 items-center [&_input]:relative [&_label]:before:absolute [&_label]:before:-inset-2 [&_label]:before:content-[""]';

export function FileList({ label, entries, loading = false, error, empty, selection }: FileListProps) {
  const labels = useLabels();
  const Link = useLink();
  const showSkeleton = useDelayedFlag(loading);
  const modal = useAnyModalOpen();
  /** The box pressed last, where a range begins. */
  const from = useRef<string | null>(null);
  const selectable = entries.filter((entry) => entry.selectable !== false).map((entry) => entry.key);
  const count = selection ? selectable.filter((key) => selection.keys.has(key)).length : 0;
  const all = count > 0 && count === selectable.length;

  // Escape belongs to an open dialog first.
  const clear = selection?.onChange;
  useEffect(() => {
    if (!clear || count === 0 || modal) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) clear(new Set());
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [clear, count, modal]);

  const toggle = (key: string, event: ChangeEvent<HTMLInputElement>) => {
    if (!selection) return;
    const next = new Set(selection.keys);
    const start = from.current === null ? -1 : selectable.indexOf(from.current);
    const end = selectable.indexOf(key);
    const range = (event.nativeEvent as MouseEvent).shiftKey && start >= 0;
    // A range takes the state of the box that ended it, as Gmail's and Finder's do.
    for (const one of range ? selectable.slice(Math.min(start, end), Math.max(start, end) + 1) : [key])
      if (event.target.checked) next.add(one);
      else next.delete(one);
    from.current = key;
    selection.onChange(next);
  };
  const toggleAll = () => selection?.onChange(new Set(all ? [] : selectable));

  let body: ReactNode;
  if (error)
    body = (
      <div role="alert" className={STATE}>
        {error}
      </div>
    );
  else if (loading)
    body = showSkeleton ? (
      <div aria-busy="true">
        <span className="sr-only">
          {label}, {labels.loading}
        </span>
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            aria-hidden
            className="flex items-center gap-3 border-t border-border px-4 py-3 first:border-t-0"
          >
            <span className="skeleton h-8 w-8 shrink-0 rounded-field" />
            <SkeletonBar width={index % 2 ? 'w-2/5' : 'w-3/5'} delay={index * 150} />
          </div>
        ))}
      </div>
    ) : null;
  else if (entries.length === 0) body = <div className={STATE}>{empty}</div>;
  else
    body = (
      <ul
        aria-label={label}
        className={`divide-y divide-border @2xl:grid @2xl:gap-x-4 ${COLUMNS[selection ? 'boxed' : 'plain']}`}
      >
        {entries.map((entry) => {
          const name = softBreaks(entry.name);
          return (
            <li
              key={entry.key}
              className={`grid items-start gap-x-3 gap-y-1 px-4 py-3 text-sm @2xl:col-span-full @2xl:grid-cols-subgrid @2xl:items-center @2xl:[grid-template-areas:none] ${ROW[selection ? 'boxed' : 'plain']} ${selection?.keys.has(entry.key) ? 'bg-accent-wash last:rounded-b-card' : ''}`}
            >
              {selection && (
                <span className={`${AREA.box} ${BOX}`}>
                  {entry.selectable !== false && (
                    <Checkbox
                      checked={selection.keys.has(entry.key)}
                      onChange={(event) => toggle(entry.key, event)}
                      label={labels.selectEntry(entry.name)}
                    />
                  )}
                </span>
              )}
              <span className={AREA.icon}>
                <KindTile label={entry.kind === 'folder' ? labels.folder : labels.file}>
                  {entry.kind === 'folder' ? (
                    <Folder className="h-4 w-4" aria-hidden />
                  ) : (
                    <File className="h-4 w-4" aria-hidden />
                  )}
                </KindTile>
              </span>
              {/* 6px above and below a 20px line: the first line is centred on the 32px kind tile. */}
              <span className={`${AREA.name} min-w-0 py-1.5 font-medium break-words text-fg`}>
                {entry.href ? (
                  <Link
                    href={entry.href}
                    className="rounded hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    {name}
                  </Link>
                ) : (
                  name
                )}
              </span>
              {/* One line under the name on a phone; from 42rem its two parts are columns of the list's grid. */}
              <span className={`${AREA.meta} flex flex-wrap gap-x-3 text-muted tabular-nums`}>
                <span className="whitespace-nowrap empty:hidden @2xl:text-end @2xl:empty:block">
                  {entry.size !== undefined && (
                    <>
                      <span className="sr-only">{labels.size} </span>
                      {entry.size}
                    </>
                  )}
                </span>
                <span>
                  {entry.modified !== undefined && (
                    <>
                      <span className="sr-only">{labels.modified} </span>
                      {entry.modified}
                    </>
                  )}
                </span>
              </span>
              <span
                inert={count > 0}
                className={`${AREA.actions} flex flex-wrap items-center gap-1 @2xl:justify-end ${count > 0 ? 'opacity-40' : ''}`}
              >
                {entry.actions}
              </span>
            </li>
          );
        })}
      </ul>
    );

  return (
    <div className="@container rounded-card border border-border">
      {selection && selectable.length > 0 && !error && !loading && (
        <div className="flex min-h-11 items-center border-b border-border px-4 text-sm text-muted">
          <span className={BOX}>
            <Checkbox
              checked={all}
              someChecked={count > 0}
              onChange={toggleAll}
              label={labels.selectAll}
            />
          </span>
          {/* The box has the name already. */}
          <span aria-hidden onClick={toggleAll} className="ml-3 cursor-pointer select-none">
            {labels.selectAll}
          </span>
        </div>
      )}
      {body}
      {/* The count for a screen reader, without moving the focus (WCAG 4.1.3). */}
      {selection && (
        <span role="status" className="sr-only">
          {count > 0 && labels.selected(count, selectable.length)}
        </span>
      )}
    </div>
  );
}
