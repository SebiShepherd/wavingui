import { type ReactNode } from 'react';
/**
 * How long a toast stays when nothing in it would be lost by its going: six
 * seconds, counted down on screen and held while the pointer rests on it
 * (spec 0001, "Changed in v0.7.4").
 */
export declare const LIFETIME_MS = 6000;
export interface ToastRequest {
    /** What happened, in the past tense: "3 tickets moved to trash". */
    readonly message: string;
    /** Offered as Undo. Reversible actions have one; the rest do not. */
    readonly undo?: (() => void) | undefined;
    /**
     * The one thing to do next, where taking it back is not the thing.
     *
     * A merge is final, so it has no undo; what the agent wants at that moment is
     * the ticket the messages moved into. Undo wins if both are given: a toast
     * with two buttons is a decision where a confirmation should have been.
     */
    readonly action?: {
        readonly label: string;
        readonly run: () => void;
    } | undefined;
    /**
     * An error stays until it is closed, announced as an alert: "Never set error
     * flags to auto dismiss" (Atlassian).
     */
    readonly tone?: 'error' | undefined;
    /**
     * Whether the undo or action can also be reached on the page itself. A toast
     * whose only way back disappears after six seconds is a time limit in the
     * sense of WCAG 2.2.1, so a toast with an undo or an action stays until it is
     * closed unless the caller says the same thing is on the page (Material 3,
     * Carbon and Fluent keep action toasts open).
     */
    readonly actionElsewhere?: boolean | undefined;
}
/** Whether this toast leaves on its own: not an error, not a sole way back. */
export declare function leavesOnItsOwn(request: ToastRequest): boolean;
interface ToastHandle {
    readonly show: (request: ToastRequest) => void;
}
/**
 * A message with break opportunities only where a reader would accept one
 * (spec 0001, "Changed in v0.8.2"; the sponsor's decision of 2026-12-20). A
 * host name breaks only after a dot before its domain, the last two labels,
 * which stay together with the punctuation that follows them: the rule the
 * sponsor approved for long addresses in WavingPanel (spec v2 section 5,
 * "Lange Adressen"). Another long token may break after `.`, `-` or `/`
 * inside it. A short token gets nothing: a break opportunity inside "3.5"
 * would be taken before the space ahead of it. What has no such place is
 * left to `overflow-wrap: break-word` on the message, the last resort.
 */
export declare function softBreaks(text: string): ReactNode;
/**
 * Which message goes where: `docs/rules/messages.md`.
 *
 * The toast itself, without the machinery that schedules it. Exported so the
 * gallery can render both of its states side by side: a component whose only
 * appearance is behind a click is a component nobody reviews.
 */
export declare function Toast({ message, undo, action, tone, countdown, paused, onDismiss, leaving, onExited, }: {
    readonly message: string;
    readonly undo?: (() => void) | undefined;
    readonly action?: {
        readonly label: string;
        readonly run: () => void;
    } | undefined;
    readonly tone?: 'error' | undefined;
    /** Draw the time left; only for a toast that leaves on its own. */
    readonly countdown?: boolean;
    /** Hold the countdown, while the pointer rests on the toast. */
    readonly paused?: boolean;
    readonly onDismiss: () => void;
    /** Playing its exit; set by the provider between dismissal and unmount. */
    readonly leaving?: boolean;
    /** Called when the exit animation has ended. */
    readonly onExited?: () => void;
}): import("react").JSX.Element;
/**
 * Feedback for actions that used to ask permission first.
 *
 * NN/g's third rule for bulk actions is clear feedback with a way to undo, and
 * Gmail is the reference implementation: do the thing, say what was done, and
 * offer to take it back. A confirmation dialog on a reversible action buys
 * nothing, because people confirm dialogs without reading them; it only costs a
 * click on every single use. Irreversible actions still get a real dialog.
 *
 * One toast at a time on purpose. A stack of them is a second list to read at
 * the moment somebody is trying to read the first one.
 */
export declare function ToastProvider({ children }: {
    readonly children: ReactNode;
}): import("react").JSX.Element;
/**
 * Say what just happened. Outside a provider this is a no-op rather than an
 * error: a missing toast must never be the reason a mutation appears to fail.
 */
export declare function useToast(): ToastHandle;
export {};
