import { File, Folder } from 'lucide-react';
import type { ReactNode } from 'react';
import { useLabels } from './labels';
import { useLink } from './link';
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
}

const STATE = 'px-4 py-10 text-center text-[13px] text-muted';
const AREA = {
  icon: '[grid-area:icon] @2xl:[grid-area:auto]',
  name: '[grid-area:name] @2xl:[grid-area:auto]',
  meta: '[grid-area:meta] @2xl:contents',
  actions: '[grid-area:actions] @2xl:[grid-area:auto]',
};

export function FileList({ label, entries, loading = false, error, empty }: FileListProps) {
  const labels = useLabels();
  const Link = useLink();
  const showSkeleton = useDelayedFlag(loading);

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
        className="divide-y divide-border @2xl:grid @2xl:grid-cols-[auto_minmax(0,1fr)_auto_auto_auto] @2xl:gap-x-4"
      >
        {entries.map((entry) => {
          const name = softBreaks(entry.name);
          return (
            <li
              key={entry.key}
              className="grid grid-cols-[2rem_minmax(0,1fr)] items-start gap-x-3 gap-y-1 px-4 py-3 text-[13px] [grid-template-areas:'icon_name'_'._meta'_'._actions'] @2xl:col-span-full @2xl:grid-cols-subgrid @2xl:items-center @2xl:[grid-template-areas:none]"
            >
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
              <span className={`${AREA.actions} flex flex-wrap items-center gap-1 @2xl:justify-end`}>
                {entry.actions}
              </span>
            </li>
          );
        })}
      </ul>
    );

  return <div className="@container rounded-card border border-border">{body}</div>;
}
