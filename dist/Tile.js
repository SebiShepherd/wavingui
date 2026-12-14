import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { CARD } from './Card';
import { useLink } from './link';
import { Tooltip } from './Tooltip';
const SQUARE = {
    accent: 'bg-accent-wash text-accent',
    danger: 'bg-danger-wash text-danger',
    success: 'bg-success-wash text-success',
    warning: 'bg-warning-wash text-warning',
};
const DESCRIPTION = { success: 'text-muted', warning: 'text-warning', danger: 'text-danger' };
export function Tile({ href, title, icon, description, meta, layout = 'tile', tone = 'accent', state }) {
    const Link = useLink();
    const stacked = layout === 'tile';
    const entry = layout === 'entry';
    return (_jsxs("div", { className: `relative flex h-full gap-3 p-4 transition-press hover:shadow-popover focus-within:ring-2 focus-within:ring-accent ${CARD} ${entry ? 'items-center sm:gap-4 sm:p-5' : 'items-start'} ${stacked ? 'sm:flex-col sm:gap-2.5 sm:p-5' : ''}`, children: [icon && (_jsx("span", { className: `grid h-9 w-9 shrink-0 place-items-center rounded-field ${SQUARE[state ?? tone]}`, "aria-hidden": true, children: icon })), _jsxs("div", { className: "w-full min-w-0 flex-1", children: [_jsx(Link, { href: href, className: `block truncate text-[15px] font-semibold outline-none after:absolute after:inset-0 after:rounded-card after:content-[''] ${tone === 'danger' ? 'text-danger' : 'text-fg'}`, children: title }), description && (_jsx("p", { className: `mt-0.5 text-sm ${state ? DESCRIPTION[state] : 'text-muted'} [&_mark]:rounded-[3px] [&_mark]:bg-accent-wash [&_mark]:px-0.5 [&_mark]:font-medium [&_mark]:text-fg line-clamp-2`, children: description })), meta && _jsx("p", { className: "mt-1 text-xs text-subtle", children: meta })] })] }));
}
/**
 * What kind of thing a row or a page is, as a small tinted square: a glyph,
 * or a short word where no neutral glyph exists (spec 0007, WavingPanel v2
 * K1). Not a control: no hover, no focus, nothing happens on a press. The
 * tint is what tells it apart from the bare icon buttons in the same row.
 * The name is on the square (`role="img"`) and in a tooltip for a pointer.
 */
export function KindTile({ label, children }) {
    return (_jsx(Tooltip, { label: label, children: _jsx("span", { role: "img", "aria-label": label, className: "grid h-8 w-8 shrink-0 place-items-center rounded-field bg-accent-wash text-[11px] font-bold leading-none text-accent", children: children }) }));
}
