/** Whether content waits below the edge of a scrolling box. */
export const moreBelow = (el: HTMLElement) => el.scrollTop + el.clientHeight < el.scrollHeight - 1;

/** The end of such a box fades, so a cut line reads as "goes on" (Carbon, modal overflow content). */
export const FADE_BELOW = '[mask-image:linear-gradient(to_bottom,black_calc(100%_-_2rem),transparent)]';
