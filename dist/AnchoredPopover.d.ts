import { type ReactNode } from 'react';
interface AnchoredPopoverProps {
    /** The element the panel hangs off. */
    readonly anchorRef: React.RefObject<HTMLElement | null>;
    /** Called for Escape and for a pointer press outside both trigger and panel. */
    readonly onDismiss: (viaKeyboard: boolean) => void;
    readonly children: ReactNode;
    /** Accessible name for the panel, where it needs one of its own. */
    readonly label?: string;
    readonly className?: string;
    /**
     * The side to prefer. It flips when that side cannot hold the panel and the
     * other has more room. `above` is for a trigger that sits at the foot of
     * something, as the account menu does at the foot of the rail.
     */
    readonly side?: 'below' | 'above';
}
export declare function AnchoredPopover({ anchorRef, onDismiss, children, label, className, side, }: AnchoredPopoverProps): import("react").ReactPortal;
export {};
