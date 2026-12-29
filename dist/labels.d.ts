import { type ReactNode } from 'react';
/**
 * The words the kit itself puts on screen, in one place a product can replace.
 *
 * Components take their own content as props; these are only the fixed words
 * a component adds on its own (a close button, a loading announcement). One
 * provider rather than a prop on each component, because a product translates
 * once, not at every call site. English is the default.
 */
export interface Labels {
    readonly close: string;
    readonly details: string;
    readonly dismiss: string;
    readonly undo: string;
    readonly loading: string;
    readonly deselect: string;
    readonly deselectAll: string;
    readonly selected: (count: number, total?: number) => string;
    /** The name of an `ActionBar`, around what `selected` says. */
    readonly actionsFor: (subject: string) => string;
    readonly customColour: string;
    readonly noColour: string;
    readonly saturationBrightness: string;
    readonly hue: string;
    readonly navigation: string;
    readonly comingSoon: (label: string) => string;
    readonly switchTheme: (to: 'light' | 'dark') => string;
    /** The account menu's name, and its trigger's when there is no address. */
    readonly account: string;
    readonly accountOf: (email: string) => string;
    /** Who the menu acts on, when there is neither a name nor an address. */
    readonly signedIn: string;
    readonly signOut: string;
    /** The copy button on a code block in `Prose`; what every copy button says when it worked or the browser refused. */
    readonly copyCode: string;
    readonly copied: string;
    readonly notCopied: string;
    /** `Pager`: its name, the range it shows, and its two buttons. */
    readonly pagination: string;
    readonly pagerRange: (first: number, last: number, total: number) => string;
    readonly newer: string;
    readonly older: string;
    /** `FileList`: the kind of an entry, and the names read before its size and date. */
    readonly folder: string;
    readonly file: string;
    readonly size: string;
    readonly modified: string;
    /** `FileList` with a selection: the box above the entries, and the one of each. */
    readonly selectAll: string;
    readonly selectEntry: (name: string) => string;
    /** `UploadList`: a file that arrived. */
    readonly uploaded: string;
    /** `Tile` with `lines`: the line after the first two, for the rest. */
    readonly moreLines: (count: number) => string;
}
export declare const ENGLISH: Labels;
export declare function LabelsProvider({ labels, children, }: {
    readonly labels: Partial<Labels>;
    readonly children: ReactNode;
}): import("react").JSX.Element;
export declare function useLabels(): Labels;
