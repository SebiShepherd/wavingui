/** The longest a fade gets, and with `scroll-py-8` the distance at which a control reached by Tab stands clear of it. */
export declare const FADE = 32;
/** A box that scrolls and calls `fadeEnds` when it does. */
export declare const FADING = "overflow-y-auto scroll-py-8";
/**
 * An end of a scrolling box fades while more waits beyond it, so a cut line
 * reads as "goes on"; an end that is reached does not. The fade is as long as
 * what is hidden there, 32px at most, so it grows as the box moves and never
 * lies over the first or the last thing in it (Base UI, scroll area, "Gradient
 * scroll fade").
 *
 * Written to the element and not kept as state: it changes with every step of
 * the scrolling, and nothing else needs to know.
 */
export declare function fadeEnds(el: HTMLElement): void;
