import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Moon, Sun } from 'lucide-react';
import { IconButton } from './Button';
import { useLabels } from './labels';
import { useLink } from './link';
import { FADE_BELOW, moreBelow } from './scroll';
import { resolveTheme, type ThemeChoice } from './theme';
import { Tooltip } from './Tooltip';

/**
 * The application frame: a rail on the left, one global bar above the content,
 * and the content itself.
 *
 * The content area is not padded and does not scroll. A screen decides whether
 * it is a document (`Page` supplies padding and scrolling) or a workspace that
 * fills the frame and scrolls its own columns.
 *
 * `h-dvh`, not `h-screen`: on a phone `100vh` ignores the browser's own chrome,
 * so the last strip of the app sits below the fold with no way to reach it.
 */
export function AppFrame({
  rail,
  bar,
  children,
}: {
  readonly rail?: ReactNode;
  readonly bar?: ReactNode;
  readonly children: ReactNode;
}) {
  return (
    // With a global bar the rail's mark is centred on the bar (56px tall, so
    // 12px above a 32px mark); without one it is level with the page title.
    // `data-app-rail`: the toast keeps clear of a frame's rail on a phone too
    // (spec 0001, "Changed in v0.8.1").
    <div
      data-app-rail={rail ? '' : undefined}
      className={`flex h-dvh overflow-hidden bg-bg text-fg ${bar ? '[--rail-top:0.75rem]' : ''}`}
    >
      {rail}
      <div className="flex min-w-0 flex-1 flex-col">
        {bar}
        {/* relative: an absolutely placed child without a positioned ancestor of its
            own (a visually hidden live region, say) is held here. Without it, it
            hangs off the page at its place in the content, and a long page makes
            the whole document scroll, rail and all, with a second scrollbar. */}
        <main className="relative min-h-0 flex-1 overflow-hidden">{children}</main>
      </div>
    </div>
  );
}

/** The global bar's frame: one height, one surface. Its contents are the product's. */
export function TopBar({ children }: { readonly children: ReactNode }) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-surface px-4">
      {children}
    </header>
  );
}

export interface RailItem {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly icon: ReactNode;
  readonly active?: boolean;
  /** Shown, named and not reachable: a destination that is planned. */
  readonly soon?: boolean;
}

const RAIL_TARGET = 'grid h-10 w-10 shrink-0 scroll-my-8 place-items-center rounded-[10px]';
/** The fade's height, and `scroll-my-8` for an entry reached by Tab: what is shown stands clear of it. */
const REVEAL = 32;

/**
 * Icons-only navigation, 56px wide.
 *
 * The width belongs to a screen's own navigation, not to repeating words the
 * icons already carry (Zendesk's outer sidebar works the same way). The label
 * is never visible, so every target carries a tooltip and an accessible name;
 * the tooltip is the kit's own because the native `title` waits a second, never
 * fires on keyboard focus and does not exist in a screenshot. Active is a filled
 * pill with `aria-current`, so it is more than colour.
 *
 * The product says which item is active: the kit has no router.
 */
export function Rail({
  brand,
  items,
  footer,
}: {
  readonly brand?: ReactNode;
  readonly items: readonly RailItem[];
  /** Settings, the account, anything pinned to the bottom. */
  readonly footer?: ReactNode;
}) {
  const L = useLabels();
  const Link = useLink();
  const nav = useRef<HTMLElement>(null);
  const [more, setMore] = useState(false);
  const active = items.find((item) => item.active)?.id;
  // On a window too low for all entries (a phone held sideways) they scroll and
  // the footer stays. The active one is brought into view, by the box alone:
  // `scrollIntoView` would move the page around the rail too.
  useEffect(() => {
    const el = nav.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      const box = el.getBoundingClientRect();
      const entry = el.querySelector('[aria-current]')?.getBoundingClientRect();
      if (entry) el.scrollTop += Math.max(0, entry.bottom + REVEAL - box.bottom) + Math.min(0, entry.top - REVEAL - box.top);
      setMore(moreBelow(el));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [active, items.length]);
  return (
    // `--rail-top`: on a phone the page's own padding, so the brand mark is
    // level with the page title; from `sm`, and under a global bar
    // (`AppFrame`), 12px, as far from the top as from the sides. See
    // `--page-pad` in css/wavingui.css.
    <aside className="flex h-full w-14 shrink-0 flex-col items-center border-r border-border bg-surface pt-(--rail-top) pb-2">
      {brand ? <div className="mb-3">{brand}</div> : null}
      {/* No scrollbar: it would take a quarter of 56px. The fade says that more follows. The 4px
          inset keeps a focus ring from being cut at the edge. */}
      <nav
        ref={nav}
        aria-label={L.navigation}
        onScroll={(event) => setMore(moreBelow(event.currentTarget))}
        className={`-mt-1 flex min-h-0 w-full flex-1 flex-col items-center gap-1 overflow-y-auto pt-1 pb-1 -mb-1 [scrollbar-width:none] ${more ? FADE_BELOW : ''}`}
      >
        {items.map((item) =>
          item.soon ? (
            <Tooltip key={item.id} label={L.comingSoon(item.label)} side="right">
              <span
                aria-label={L.comingSoon(item.label)}
                aria-disabled
                className={`${RAIL_TARGET} cursor-not-allowed text-faint`}
              >
                {item.icon}
              </span>
            </Tooltip>
          ) : (
            <Tooltip key={item.id} label={item.label} side="right">
              <Link
                href={item.href}
                aria-label={item.label}
                aria-current={item.active ? 'page' : undefined}
                className={`${RAIL_TARGET} transition-press ${
                  item.active
                    ? 'bg-accent-wash text-accent'
                    : 'text-muted hover:bg-surface-raised hover:text-fg'
                }`}
              >
                {item.icon}
              </Link>
            </Tooltip>
          ),
        )}
      </nav>
      {footer ? <div className="mt-1 flex w-full flex-col items-center gap-1 px-1">{footer}</div> : null}
    </aside>
  );
}

/**
 * Light or dark, as one button that names the set it will move to. `system`
 * resolves first, so following a dark operating system and pressing the sun
 * means light. Where the choice is stored is the product's business.
 */
export function ThemeToggle({
  choice,
  onChange,
  className,
}: {
  readonly choice: ThemeChoice;
  readonly onChange: (choice: ThemeChoice) => void;
  readonly className?: string;
}) {
  const L = useLabels();
  const dark = resolveTheme(choice) === 'dark';
  return (
    <IconButton
      label={L.switchTheme(dark ? 'light' : 'dark')}
      onClick={() => onChange(dark ? 'light' : 'dark')}
      className={className}
    >
      {dark ? (
        <Sun className="h-[18px] w-[18px]" aria-hidden />
      ) : (
        <Moon className="h-[18px] w-[18px]" aria-hidden />
      )}
    </IconButton>
  );
}
