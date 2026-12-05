import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Fragment, useEffect, useRef, useState } from 'react';
import { Check, ChevronsUpDown, ChevronUp, LogOut } from 'lucide-react';
import { AnchoredPopover } from './AnchoredPopover';
import { Avatar } from './Avatar';
import { MENU_ITEM, POPOVER } from './field';
import { useLabels } from './labels';
import { personInitials, personName } from './Person';
import { Tooltip } from './Tooltip';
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
export function AccountMenu({ person, glyph, context, groups, onSignOut, collapsed = false, defaultOpen = false, }) {
    const L = useLabels();
    const [open, setOpen] = useState(defaultOpen);
    const triggerRef = useRef(null);
    const menuRef = useRef(null);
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
        if (!open || defaultOpen)
            return;
        const frame = requestAnimationFrame(() => menuRef.current?.querySelector('[role^="menuitem"]')?.focus());
        return () => cancelAnimationFrame(frame);
    }, [open, defaultOpen]);
    /** Arrow, Home and End move between items, as a menu is expected to. */
    function onMenuKeyDown(event) {
        const items = [...(menuRef.current?.querySelectorAll('[role^="menuitem"]') ?? [])];
        if (items.length === 0)
            return;
        const current = items.indexOf(document.activeElement);
        const next = {
            ArrowDown: (current + 1) % items.length,
            ArrowUp: (current - 1 + items.length) % items.length,
            Home: 0,
            End: items.length - 1,
        }[event.key];
        if (next === undefined)
            return;
        event.preventDefault();
        items[next]?.focus();
    }
    function select(run) {
        setOpen(false);
        run();
    }
    const trigger = (_jsxs("button", { ref: triggerRef, type: "button", "aria-haspopup": "menu", "aria-expanded": open, "aria-label": label, onClick: () => setOpen((v) => !v), className: `flex w-full items-center gap-3 rounded-[10px] px-2 py-2 text-left transition-press hover:bg-surface-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${open ? 'bg-surface-raised' : ''}`, children: [_jsx(Avatar, { name: name, initials: personInitials(person, L.signedIn), imageUrl: person.imageUrl, tone: "accent", children: glyph }), !collapsed && (_jsxs(_Fragment, { children: [_jsxs("span", { className: "min-w-0 flex-1", children: [_jsx("span", { className: "block truncate text-sm text-fg", children: name }), context && _jsx("span", { className: "block truncate text-xs text-subtle", children: context })] }), switches ? (_jsx(ChevronsUpDown, { className: "h-4 w-4 shrink-0 text-subtle", "aria-hidden": true })) : (_jsx(ChevronUp, { className: "h-4 w-4 shrink-0 text-subtle", "aria-hidden": true }))] }))] }));
    return (_jsxs(_Fragment, { children: [_jsx(Tooltip, { label: label, side: "right", disabled: !collapsed, children: trigger }), open && (_jsx(AnchoredPopover, { anchorRef: triggerRef, side: "above", onDismiss: (viaKeyboard) => {
                    setOpen(false);
                    if (viaKeyboard)
                        triggerRef.current?.focus();
                }, className: `p-1 ${POPOVER} ${collapsed ? 'w-56' : ''}`, children: _jsxs("div", { ref: menuRef, role: "menu", "aria-label": L.account, onKeyDown: onMenuKeyDown, children: [collapsed && _jsx("p", { className: "truncate px-2.5 py-1.5 text-xs text-subtle", children: email || context || L.signedIn }), visibleGroups.map((group, g) => (_jsxs(Fragment, { children: [group.label && (_jsx("p", { className: "px-2.5 py-1.5 text-xs uppercase tracking-wide text-subtle", children: group.label })), group.items.map((item, i) => (_jsxs("button", { type: "button", role: item.checked === undefined ? 'menuitem' : 'menuitemradio', "aria-checked": item.checked, onClick: () => select(item.onSelect), className: MENU_ITEM, children: [item.icon, _jsx("span", { className: "min-w-0 flex-1 truncate", children: item.label }), item.checked && _jsx(Check, { className: "h-4 w-4 shrink-0 text-accent", "aria-hidden": true })] }, i))), _jsx("div", { className: "my-1 h-px bg-border" })] }, g))), _jsxs("button", { type: "button", role: "menuitem", onClick: () => select(onSignOut), className: MENU_ITEM, children: [_jsx(LogOut, { className: "h-4 w-4 shrink-0", "aria-hidden": true }), L.signOut] })] }) }))] }));
}
