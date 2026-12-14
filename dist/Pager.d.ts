interface PagerProps {
    /** How many entries come before this page: 0 on the first. */
    readonly offset: number;
    readonly pageSize: number;
    readonly total: number;
    /** Go to the page before, towards the newest entries. */
    readonly onNewer: () => void;
    /** Go to the page after, towards the oldest entries. */
    readonly onOlder: () => void;
}
/**
 * The bar under a paged list: which entries are shown, and one step either
 * way (spec 0007, WavingPanel v2 P1). Nothing when everything fits on one
 * page. Newest first is the order it is named for, the log it was made for;
 * the words come from `LabelsProvider`, so a product calls the steps what its
 * list needs. A step that leads nowhere is disabled, not hidden, so the other
 * one keeps its place.
 */
export declare function Pager({ offset, pageSize, total, onNewer, onOlder }: PagerProps): import("react").JSX.Element | null;
export {};
