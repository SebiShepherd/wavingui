import type { ReactNode } from 'react';
/**
 * An entry point to one page: icon, title, one line of description, a quiet
 * meta line, and the whole surface as the click target (spec 0006).
 *
 * The link is a real `<a>` on the title, and its `::after` is stretched over
 * the tile, so the tile clicks anywhere while a screen reader hears one link
 * named by the title, not the whole card read out (Heydon Pickering,
 * Inclusive Components "Cards"; Adrian Roselli on block links). The ring is
 * drawn on the tile with `:focus-within`, the link's own outline is off.
 * Nothing else in a tile may be interactive: the stretched link covers it.
 *
 * Below `sm` a tile is a compact row with the icon on the left, from `sm`
 * the icon stands above the title, as help centres lay out their category
 * tiles (HubSpot, Zendesk, Intercom).
 */
export interface TileProps {
    readonly href: string;
    readonly title: string;
    /** A 20px glyph, decorative: `<Mail className="h-5 w-5" aria-hidden />`. */
    readonly icon?: ReactNode;
    /** One line; longer text is cut with an ellipsis. Also takes a search snippet. */
    readonly description?: ReactNode;
    /** Quiet, after the description: a group, a date. */
    readonly meta?: ReactNode;
    /** `row` keeps the compact row at every width, for search hits. */
    readonly layout?: 'tile' | 'row';
}
export declare function Tile({ href, title, icon, description, meta, layout }: TileProps): import("react").JSX.Element;
