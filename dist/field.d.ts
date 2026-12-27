/**
 * The form vocabulary, as class lists rather than as components.
 *
 * Every screen builds its own inputs - a select here, a textarea there, a
 * number with a suffix - so wrapping them in components would mean a prop for
 * every difference. What actually has to be identical is the *look*: one
 * height, one radius, one focus treatment. That is what lives here, and it is
 * what made a settings field and a contact field visibly different controls
 * before.
 */
/** The focus treatment, on its own so a custom control can wear it too. */
export declare const FOCUS_RING = "focus:outline-none focus:border-accent focus:ring-[3px] focus:ring-accent-wash";
/**
 * A text input, a select or a textarea. 40px high, 12px radius.
 *
 * `field-gaps` (wavingui.css, spec 0009) gives it its distances: 8px under a
 * label, 6px above a hint or error. The field carries them, so a form gets them
 * by using the field and no caller sets or forgets them.
 */
export declare const FIELD = "field-gaps w-full rounded-field border border-border bg-bg px-3.5 text-sm text-fg transition-press placeholder:text-subtle disabled:opacity-50 focus:outline-none focus:border-accent focus:ring-[3px] focus:ring-accent-wash";
/** The same, sized for a single line. Textareas set their own height. */
export declare const FIELD_INPUT = "field-gaps w-full rounded-field border border-border bg-bg px-3.5 text-sm text-fg transition-press placeholder:text-subtle disabled:opacity-50 focus:outline-none focus:border-accent focus:ring-[3px] focus:ring-accent-wash h-10";
/** A field that failed validation. Replaces the border, keeps everything else. */
export declare const FIELD_INVALID = "border-danger focus:border-danger focus:ring-danger-wash";
/** The label above a field. `block`, so a label that wraps keeps its own line height. */
export declare const FIELD_LABEL = "block text-sm font-medium text-fg";
/**
 * The line above a field when its label has an `InfoTip` beside it: label and
 * symbol go in, the field follows and keeps its 8px.
 */
export declare const FIELD_HEAD = "field-head flex items-center";
/**
 * The sentence under a field that explains what it does: one short sentence. A
 * limit or a rule stands here, never behind a symbol (`docs/rules/messages.md`).
 */
export declare const FIELD_HINT = "max-w-read text-sm text-subtle";
/**
 * A search field or a filter control in the chrome of a list.
 *
 * These are pills, not boxes: they float on a pane rather than sitting in a
 * form, and the shape is what tells them apart from the fields inside a card.
 */
export declare const SEARCH_PILL = "flex h-9 items-center gap-2 rounded-pill border border-border bg-surface px-3.5 transition-press focus-within:border-accent focus-within:ring-[3px] focus-within:ring-accent-wash";
/** The bare input inside a `SEARCH_PILL`. */
export declare const SEARCH_INPUT = "w-full min-w-0 bg-transparent text-sm text-fg placeholder:text-subtle focus:outline-none";
/**
 * A filter or sort control in a chrome bar: same pill, smaller, a button.
 *
 * Shape only. The colours are the two states below, and they are deliberately
 * not folded into this constant: `border-border` and `border-accent` set the
 * same property, so a caller concatenating "the base plus the active bit" would
 * be relying on the order Tailwind happened to emit them in rather than on the
 * order it wrote them. Always pass exactly one of the two.
 */
export declare const FILTER_PILL_BASE = "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-pill border text-sm transition-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-45";
/**
 * The pill's height, apart from the rest of it, because one caller needs a
 * different one: inside a selection bar these triggers stand beside `h-8`
 * verbs, and a 30px trigger in a row of 32px squares is a row that does not
 * line up. Passed rather than overridden - two height utilities on one element
 * are resolved by the order Tailwind emitted them, not by the order written.
 */
export declare const FILTER_PILL_HEIGHT = "h-[30px]";
/**
 * The inset, as one of two sets rather than as a base plus an override.
 *
 * Same rule as the colours above: `px-2` and `pl-[5px]` set the same property,
 * so a caller adding the second to the first is trusting the order Tailwind
 * emitted them in. A pill that leads with a face wants the circle inset by as
 * much as it is from the top and bottom - 4px inside a 30px pill holding a
 * 20px circle and a 1px edge - while a pill leading with a word wants the text
 * is wider. Two sets, pick one.
 *
 * Narrower below `sm`: three of these live in the bulk action bar, and on a
 * 390px screen the wider inset is what pushes the way out of the bar off the
 * edge.
 *
 * `NONE` is for a pill that has shrunk to a square around one glyph. It is a
 * member of this set rather than a `px-0` a caller appends, because appending
 * it did not work: the responsive `sm:px-3` above beats an unprefixed `px-0`
 * whatever order they are written in, so the square kept 12px of inset either
 * side of a 32px box and squeezed its own icon to six pixels.
 */
export declare const FILTER_PILL_PAD = "px-2 sm:px-3";
export declare const FILTER_PILL_PAD_AVATAR = "pl-1 pr-2 sm:pr-3";
export declare const FILTER_PILL_PAD_NONE = "px-0";
export declare const FILTER_PILL_IDLE = "border-border bg-surface text-muted hover:text-fg";
/** The pill while its menu is open or its filter is set. */
export declare const FILTER_PILL_ACTIVE = "border-accent bg-accent-wash font-medium text-accent";
/** The everyday pill: shape plus the resting colours. */
export declare const FILTER_PILL = "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-pill border text-sm transition-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-45 h-[30px] px-2 sm:px-3 border-border bg-surface text-muted hover:text-fg";
/**
 * Shape plus whichever state the caller is in, and whichever inset its contents
 * need. `leading: 'avatar'` is for a pill whose first child is a circle;
 * `'icon'` is for one that is nothing but a glyph and sets its width itself.
 */
export declare function filterPill(active: boolean, leading?: 'avatar' | 'icon', height?: string): string;
/** A menu or popover opening from a control. */
export declare const POPOVER = "rounded-card border border-border bg-overlay shadow-popover";
/** A row inside a menu. */
export declare const MENU_ITEM = "flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-left text-sm text-muted transition-press hover:bg-surface-raised hover:text-fg focus:outline-none focus-visible:bg-surface-raised focus-visible:text-fg focus-visible:ring-2 focus-visible:ring-accent";
/**
 * A navigation row that can be the current one: queues, settings sections, rail
 * entries. Active is a filled surface, not an edge - the inset bar it replaces
 * needed a border on one side only, which no other element in the app has.
 */
export declare const NAV_ROW = "flex items-center gap-2.5 rounded-[10px] px-2.5 text-sm transition-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";
export declare const NAV_ROW_ACTIVE = "bg-accent-wash font-semibold text-accent";
export declare const NAV_ROW_IDLE = "text-muted hover:bg-surface-raised hover:text-fg";
