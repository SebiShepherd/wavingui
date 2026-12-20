/**
 * Where a page sits in a hierarchy, such as a folder in a file tree: a link
 * to each level above it, then the current level as text.
 *
 * WAI-ARIA APG, Breadcrumb: a list of links "in hierarchical order", inside a
 * labelled navigation landmark, the current page marked `aria-current`. The
 * current level is not a link (NN/g: "You should never have a link that does
 * nothing"). The separator is a chevron, hidden from assistive technology.
 *
 * In a narrow container (below 32rem) the levels between the first and the
 * parent fold into an ellipsis, as GOV.UK's breadcrumbs show only the first
 * and the last items on a phone and NN/g advises shortening the trail there.
 * The parent stays, because it is the step back up. A name too long for the
 * line breaks only at a sensible place (`softBreaks`), never mid word.
 */
export interface Crumb {
    readonly label: string;
    readonly href: string;
}
export declare function Breadcrumb({ label, items }: {
    readonly label: string;
    readonly items: readonly Crumb[];
}): import("react").JSX.Element;
