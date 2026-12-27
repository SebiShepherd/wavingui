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
    /** Buttons that belong to the message: under it on a phone, beside it from `sm`. */
    readonly action?: ReactNode;
    readonly children: ReactNode;
    readonly ref?: Ref<HTMLDivElement>;
}
/**
 * A message that belongs to the page: what holds for it ("these files are
 * read-only") or what an action on it came to (spec 0009). One box for both, as
 * in Primer, USWDS and Atlassian. For a result that needs no place on the page
 * there is the toast, for a field the text under it.
 *
 * The tone is in the icon and the ground, the words stay in the text colour. It
 * keeps 16px to whatever stands above and below it; block margins collapse, so
 * a neighbour's own distance does not add up.
 */
export declare function Notice({ tone, role, action, children, ref }: NoticeProps): import("react").JSX.Element;
export {};
