import { Fragment, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Check, ChevronsUpDown, ChevronUp, LogOut } from 'lucide-react';
import { AnchoredPopover } from './AnchoredPopover';
import { Avatar } from './Avatar';
import { MENU_ITEM, POPOVER } from './field';
import { useLabels } from './labels';
import { personInitials, personName, type PersonLike } from './Person';
import { Tooltip } from './Tooltip';

export interface AccountMenuItem {
  readonly label: string;
  /** A 16px glyph, e.g. `<UserCog className="h-4 w-4 shrink-0" aria-hidden />`. */
  readonly icon: ReactNode;
  /** Called after the menu has closed. */
  readonly onSelect: () => void;
  /**
   * Set on every item of a choice between peers, true on the current one: the
   * organisation switch. The item then carries a tick and `aria-checked`, and
   * the trigger shows the switcher's up and down chevrons.
   */
  readonly checked?: boolean;
}

export interface AccountMenuGroup {
  /** Small capitals above the group, e.g. "Organizations". */
  readonly label?: string;
  readonly items: readonly AccountMenuItem[];
}

interface AccountMenuProps {
  /** Who is signed in. The address is the line at the top of the collapsed menu and the trigger's name. */
  readonly person: PersonLike;
  /**
   * The second line of the expanded trigger: in a multi-tenant product the
   * active organisation, because the question is always "which one am I in".
   */
  readonly context?: string;
  /** The groups above sign-out, divided by a rule. Leave out a group with nothing to choose. */
  readonly groups: readonly AccountMenuGroup[];
  readonly onSignOut: () => void;
  /**
   * Stands in the circle instead of the initials, e.g. a person glyph in a
   * product with one operator, where a letter names nobody (WavingPanel#24).
   */
  readonly glyph?: ReactNode;
  /** The rail is icon-only; the trigger is then the face alone and the menu opens over the content beside it. */
  readonly collapsed?: boolean;
  /** Gallery only: render the menu open so its states can be reviewed. */
  readonly defaultOpen?: boolean;
}

/**
 * Identity and what acts on it, at the foot of the navigation rail.
 *
 * Lifted from Hikaru's `apps/web/src/app/shell/AccountMenu.tsx` (wavingui#9,
 * spec 0004). Placement follows the primary navigation: where a persistent left
 * rail owns navigation, that rail owns identity too, which is what Linear,
 * Notion, Vercel and Supabase do, and what GitLab moved to. A gear in the top
 * bar belongs to suites whose primary navigation is the top bar itself, and it
 * leaves the account split across two corners.
 *
 * Sign-out stays behind the menu rather than in the chrome as a bare icon,
 * because one stray click on an unlabelled door icon ends the session.
 *
 * Presentational: the product brings the person, the items and what each one
 * does. Hikaru's organisation switch is a group whose items carry `checked`.
 */
export function AccountMenu({
  person,
  glyph,
  context,
  groups,
  onSignOut,
  collapsed = false,
  defaultOpen = false,
}: AccountMenuProps) {
  const L = useLabels();
  const [open, setOpen] = useState(defaultOpen);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const email = person.email?.trim() ?? '';
  const name = personName(person, L.signedIn);
  const label = email ? L.accountOf(email) : L.account;
  const switches = groups.some((group) => group.items.some((item) => item.checked !== undefined));
  const visibleGroups = groups.filter((group) => group.items.length > 0);

  useEffect(() => {
    // Focus lands on the first item, but only when somebody opened the menu. A
    // menu that stands open because the gallery renders it that way was opened
    // by nobody, and taking focus there scrolls the page to it (hikaru#265).
    // A frame later, because the panel is hidden until it has been measured
    // and a hidden element cannot take focus.
    if (!open || defaultOpen) return;
    const frame = requestAnimationFrame(() =>
      menuRef.current?.querySelector<HTMLElement>('[role^="menuitem"]')?.focus(),
    );
    return () => cancelAnimationFrame(frame);
  }, [open, defaultOpen]);

  /** Arrow, Home and End move between items, as a menu is expected to. */
  function onMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const items = [...(menuRef.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? [])];
    if (items.length === 0) return;
    const current = items.indexOf(document.activeElement as HTMLElement);
    const next = {
      ArrowDown: (current + 1) % items.length,
      ArrowUp: (current - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    items[next]?.focus();
  }

  function select(run: () => void) {
    setOpen(false);
    run();
  }

  const trigger = (
    <button
      ref={triggerRef}
      type="button"
      aria-haspopup="menu"
      aria-expanded={open}
      aria-label={label}
      onClick={() => setOpen((v) => !v)}
      className={`flex w-full items-center gap-3 rounded-[10px] px-2 py-2 text-left transition-press hover:bg-surface-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
        open ? 'bg-surface-raised' : ''
      }`}
    >
      <Avatar name={name} initials={personInitials(person, L.signedIn)} imageUrl={person.imageUrl} tone="accent">
        {glyph}
      </Avatar>
      {!collapsed && (
        <>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm text-fg">{name}</span>
            {context && <span className="block truncate text-xs text-subtle">{context}</span>}
          </span>
          {/* Says it opens something, with the pointer nowhere near it. The up
              and down pair is the workspace switcher's signature, so it is used
              only when there is somewhere to switch to. */}
          {switches ? (
            <ChevronsUpDown className="h-4 w-4 shrink-0 text-subtle" aria-hidden />
          ) : (
            <ChevronUp className="h-4 w-4 shrink-0 text-subtle" aria-hidden />
          )}
        </>
      )}
    </button>
  );

  return (
    <>
      {/* The collapsed trigger is a face and nothing else, so it is named by a
          tooltip like every other icon-only control. */}
      <Tooltip label={label} side="right" disabled={!collapsed}>
        {trigger}
      </Tooltip>
      {open && (
        <AnchoredPopover
          anchorRef={triggerRef}
          side="above"
          onDismiss={(viaKeyboard) => {
            setOpen(false);
            if (viaKeyboard) triggerRef.current?.focus();
          }}
          className={`p-1 ${POPOVER} ${collapsed ? 'w-56' : ''}`}
        >
          <div ref={menuRef} role="menu" aria-label={L.account} onKeyDown={onMenuKeyDown}>
            {/* Only when collapsed: a menu that acts on an account should name
                it, but the expanded trigger already does. Without an address,
                the context names it ("signed in with Laptop"). */}
            {collapsed && <p className="truncate px-2.5 py-1.5 text-xs text-subtle">{email || context || L.signedIn}</p>}
            {visibleGroups.map((group, g) => (
              <Fragment key={g}>
                {group.label && (
                  <p className="px-2.5 py-1.5 text-xs uppercase tracking-wide text-subtle">{group.label}</p>
                )}
                {group.items.map((item, i) => (
                  <button
                    key={i}
                    type="button"
                    role={item.checked === undefined ? 'menuitem' : 'menuitemradio'}
                    aria-checked={item.checked}
                    onClick={() => select(item.onSelect)}
                    className={MENU_ITEM}
                  >
                    {item.icon}
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    {item.checked && <Check className="h-4 w-4 shrink-0 text-accent" aria-hidden />}
                  </button>
                ))}
                <div className="my-1 h-px bg-border" />
              </Fragment>
            ))}
            <button type="button" role="menuitem" onClick={() => select(onSignOut)} className={MENU_ITEM}>
              <LogOut className="h-4 w-4 shrink-0" aria-hidden />
              {L.signOut}
            </button>
          </div>
        </AnchoredPopover>
      )}
    </>
  );
}
