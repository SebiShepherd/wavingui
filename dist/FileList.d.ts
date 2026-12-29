import { type ReactNode } from 'react';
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
export declare function FileList({ label, entries, loading, error, empty, selection }: FileListProps): import("react").JSX.Element;
export {};
