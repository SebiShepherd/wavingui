import type { ReactNode } from 'react';
import { CARD } from './Card';
import { useLink } from './link';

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

export function Tile({ href, title, icon, description, meta, layout = 'tile' }: TileProps) {
  const Link = useLink();
  const stacked = layout === 'tile';
  return (
    <div
      className={`relative flex items-start gap-3 p-4 transition-press hover:shadow-popover focus-within:ring-2 focus-within:ring-accent ${CARD} ${
        stacked ? 'sm:flex-col sm:gap-2.5 sm:p-5' : ''
      }`}
    >
      {icon && (
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-field bg-accent-wash text-accent" aria-hidden>
          {icon}
        </span>
      )}
      <div className="w-full min-w-0 flex-1">
        <Link
          href={href}
          className="block truncate text-[15px] font-semibold text-fg outline-none after:absolute after:inset-0 after:rounded-card after:content-['']"
        >
          {title}
        </Link>
        {description && <p className={`mt-0.5 text-sm text-muted [&_mark]:rounded-[3px] [&_mark]:bg-accent-wash [&_mark]:px-0.5 [&_mark]:font-medium [&_mark]:text-fg ${stacked ? 'truncate' : 'line-clamp-2'}`}>{description}</p>}
        {meta && <p className="mt-1 text-xs text-subtle">{meta}</p>}
      </div>
    </div>
  );
}
