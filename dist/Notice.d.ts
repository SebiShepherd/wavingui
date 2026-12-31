import type { ReactNode, Ref } from 'react';
export type NoticeTone = 'info' | 'success' | 'warning' | 'danger';
interface NoticeProps {
    readonly tone?: NoticeTone;
    /**
     * For a message that appears while the page is open: `status` for a result,
     * `alert` for a failure. Leave it out for one that is there when the page
     * loads, which is read in its place.
     */
    readonly role?: 'status' | 'alert' | 'timer';
    /** Buttons that belong to the message: under it in a narrow box, beside it from 32rem. */
    readonly action?: ReactNode;
    /** A string breaks a long host name only before its domain, as in the toast. */
    readonly children: ReactNode;
    readonly ref?: Ref<HTMLDivElement>;
}
/**
 * A message that belongs to the page: what holds for it ("these files are
 * read-only") or what an action on it came to (spec 0009). One box for both, as
 * in Primer, USWDS and Atlassian. For a result that needs no place on the page
 * there is the toast, for a field the text under it.
 *
 * Which message goes where: `docs/rules/messages.md`.
 *
 * The tone is in the icon and the ground, the words stay in the text colour. It
 * keeps 16px to whatever stands above and below it; block margins collapse, so
 * a neighbour's own distance does not add up.
 *
 * The words take the width of the box and not a reading width of their own: a
 * message is one or two sentences, and a cap left a single word on the second
 * line of a box with room beside it (spec 0009, "The width of the words"). Where
 * they wrap, `text-pretty` keeps the last line from being one word.
 *
 * Words and buttons beside each other share one middle, whichever of the two is
 * higher. The icon stays on the first line, also in a box of several: that is
 * where reading starts, and Primer and Carbon do the same (spec 0009). With one
 * line that is the middle of the box.
 *
 * The box decides and not the window: in a side column on a wide screen the
 * buttons left the words a letter's width (#80). They take half of the box at
 * most, and long labels stand under each other there.
 */
export declare function Notice({ tone, role, action, children, ref }: NoticeProps): import("react").JSX.Element;
export {};
