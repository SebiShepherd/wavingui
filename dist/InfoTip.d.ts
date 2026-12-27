import { type ReactNode } from 'react';
interface InfoTipProps {
    /** What it explains, in the words beside it. It names the button: "About New site". */
    readonly about: string;
    /** A few sentences. No links and no controls: the panel does not take the focus. */
    readonly children: ReactNode;
}
/**
 * An explanation behind an info symbol, beside the words it explains.
 *
 * The last of five steps for a long explanation: leave out, shorten, say it when
 * it matters, link, and only then this (`docs/rules/messages.md`).
 *
 * Only for what nobody misses who never opens it: how something works inside,
 * where a value comes from, what a term means. A limit, a rule, a consequence, a
 * state or an error stays on the page, because most people never open the symbol.
 *
 * A toggletip, not a tooltip: it opens by click, tap, Enter or Space and stays
 * until the button is pressed again, Escape, or a press elsewhere, so it works on
 * a touchscreen and can be read at leisure. The words are announced by a live
 * region beside the button, which is there before it speaks; the panel hangs at
 * the end of the document and is hidden from screen readers, as `Tooltip`'s
 * bubble is, so nothing is read twice.
 *
 * The button is 36px, its margins take the height back, so a line of text with
 * a symbol is no taller than one without.
 */
export declare function InfoTip({ about, children }: InfoTipProps): import("react").JSX.Element;
export {};
