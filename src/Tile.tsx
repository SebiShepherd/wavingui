import type { ReactNode } from 'react';
import { CARD } from './Card';
import { useLabels } from './labels';
import { useLink } from './link';
import { Tooltip } from './Tooltip';

/**
 * An entry point to one page (or, without `href`, a status card in the same
 * look; v0.9.3): icon, title, one line of description, a quiet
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
export type TileState = 'success' | 'warning' | 'danger';

export interface TileProps {
  /**
   * Where the tile leads. Without it the tile is a plain card in the same
   * look: the title is text, no hover lift, no focus ring, nothing to press,
   * for a status area that has no page of its own yet (v0.9.3).
   */
  readonly href?: string;
  readonly title: string;
  /** A 20px glyph, decorative: `<Mail className="h-5 w-5" aria-hidden />`. */
  readonly icon?: ReactNode;
  /** Up to two lines, then an ellipsis. Also takes a search snippet. */
  readonly description?: ReactNode;
  /**
   * Cause lines for a status tile, in place of `description`: each line
   * wraps whole, none is cut. At most two show; past two, a third line says
   * how many more ("and 2 more", `labels.moreLines`), in the state colour
   * like the lines (spec 0001, v0.9.2; WavingPanel start page).
   */
  readonly lines?: readonly ReactNode[];
  /** Quiet, after the description: a group, a date. In a stretched grid row it sits at the bottom. */
  readonly meta?: ReactNode;
  /**
   * `row` keeps the compact row at every width, for search hits. `entry` is
   * the row with the icon centred on the text, for the sections of a record's
   * page: a title and one short line saying where that section stands
   * (spec 0007, WavingPanel v2 D1).
   */
  readonly layout?: 'tile' | 'row' | 'entry';
  /** `danger` for the entry that destroys: red title, red icon square. */
  readonly tone?: 'accent' | 'danger';
  /**
   * The icon square carries a state in its colour, and the caller's glyph
   * carries it in its shape (a shield with a tick, a mark, a cross), so the
   * state never rests on colour alone. A warning or danger state colours the
   * description too; success leaves it quiet (spec 0007, WavingPanel v2 Z1).
   */
  readonly state?: TileState;
}

const SQUARE = {
  accent: 'bg-accent-wash text-accent',
  danger: 'bg-danger-wash text-danger',
  success: 'bg-success-wash text-success',
  warning: 'bg-warning-wash text-warning',
} as const;

const DESCRIPTION = { success: 'text-muted', warning: 'text-warning', danger: 'text-danger' } as const;

/** Shown lines before the count line. */
const MAX_LINES = 2;

export function Tile({ href, title, icon, description, lines, meta, layout = 'tile', tone = 'accent', state }: TileProps) {
  const Link = useLink();
  const labels = useLabels();
  const colour = state ? DESCRIPTION[state] : 'text-muted';
  const stacked = layout === 'tile';
  const entry = layout === 'entry';
  const titleColour = tone === 'danger' ? 'text-danger' : 'text-fg';
  return (
    <div
      className={`relative flex h-full gap-3 p-4 ${href ? 'transition-press hover:shadow-popover focus-within:ring-2 focus-within:ring-accent' : ''} ${CARD} ${
        entry ? 'items-center sm:gap-4 sm:p-5' : 'items-start'
      } ${stacked ? 'sm:flex-col sm:gap-2.5 sm:p-5' : ''}`}
    >
      {icon && (
        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-field ${SQUARE[state ?? tone]}`} aria-hidden>
          {icon}
        </span>
      )}
      <div className="flex w-full min-w-0 flex-1 flex-col">
        {href ? (
          <Link
            href={href}
            className={`block truncate text-[15px] font-semibold outline-none after:absolute after:inset-0 after:rounded-card after:content-[''] ${titleColour}`}
          >
            {title}
          </Link>
        ) : (
          <span className={`block truncate text-[15px] font-semibold ${titleColour}`}>{title}</span>
        )}
        {lines && lines.length > 0 ? (
          <p className={`mt-0.5 text-sm ${colour}`}>
            {lines.slice(0, MAX_LINES).map((line, i) => (
              <span key={i} className="block">
                {line}
              </span>
            ))}
            {lines.length > MAX_LINES && <span className="block">{labels.moreLines(lines.length - MAX_LINES)}</span>}
          </p>
        ) : description && (
          <p
            className={`mt-0.5 text-sm ${colour} [&_mark]:rounded-[3px] [&_mark]:bg-accent-wash [&_mark]:px-0.5 [&_mark]:font-medium [&_mark]:text-fg line-clamp-2`}
          >
            {description}
          </p>
        )}
        {meta && <p className="mt-auto pt-1 text-xs text-subtle">{meta}</p>}
      </div>
    </div>
  );
}

export interface KindTileProps {
  /** The kind in words: the tooltip, and the name assistive technology reads. */
  readonly label: string;
  /** A 16px glyph (`<FileCode className="h-4 w-4" aria-hidden />`) or a short word such as `PHP`. */
  readonly children: ReactNode;
}

/**
 * What kind of thing a row or a page is, as a small tinted square: a glyph,
 * or a short word where no neutral glyph exists (spec 0007, WavingPanel v2
 * K1). Not a control: no hover, no focus, nothing happens on a press. The
 * tint is what tells it apart from the bare icon buttons in the same row.
 * The name is on the square (`role="img"`) and in a tooltip for a pointer.
 */
export function KindTile({ label, children }: KindTileProps) {
  return (
    <Tooltip label={label}>
      <span
        role="img"
        aria-label={label}
        className="grid h-8 w-8 shrink-0 place-items-center rounded-field bg-accent-wash text-[11px] font-bold leading-none text-accent"
      >
        {children}
      </span>
    </Tooltip>
  );
}
