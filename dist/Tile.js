import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { CARD } from './Card';
import { useLabels } from './labels';
import { useLink } from './link';
import { Tooltip } from './Tooltip';
const SQUARE = {
    accent: 'bg-accent-wash text-accent',
    danger: 'bg-danger-wash text-danger',
    success: 'bg-success-wash text-success',
    warning: 'bg-warning-wash text-warning',
};
const DESCRIPTION = { success: 'text-muted', warning: 'text-warning', danger: 'text-danger' };
/** Shown lines before the count line. */
const MAX_LINES = 2;
export function Tile({ href, title, icon, description, lines, meta, layout = 'tile', tone = 'accent', state }) {
    const Link = useLink();
    const labels = useLabels();
    const colour = state ? DESCRIPTION[state] : 'text-muted';
    const stacked = layout === 'tile';
    const entry = layout === 'entry';
    const titleColour = tone === 'danger' ? 'text-danger' : 'text-fg';
    return (_jsxs("div", { className: `relative flex h-full gap-3 p-4 ${href ? 'transition-press hover:shadow-popover focus-within:ring-2 focus-within:ring-accent' : ''} ${CARD} ${entry ? 'items-center sm:gap-4 sm:p-5' : 'items-start'} ${stacked ? 'sm:flex-col sm:gap-2.5 sm:p-5' : ''}`, children: [icon && (_jsx("span", { className: `grid h-9 w-9 shrink-0 place-items-center rounded-field ${SQUARE[state ?? tone]}`, "aria-hidden": true, children: icon })), _jsxs("div", { className: "flex w-full min-w-0 flex-1 flex-col", children: [href ? (_jsx(Link, { href: href, className: `block truncate text-[15px] font-semibold outline-none after:absolute after:inset-0 after:rounded-card after:content-[''] ${titleColour}`, children: title })) : (_jsx("span", { className: `block truncate text-[15px] font-semibold ${titleColour}`, children: title })), lines && lines.length > 0 ? (_jsxs("p", { className: `mt-0.5 text-sm ${colour}`, children: [lines.slice(0, MAX_LINES).map((line, i) => (_jsx("span", { className: "block", children: line }, i))), lines.length > MAX_LINES && _jsx("span", { className: "block", children: labels.moreLines(lines.length - MAX_LINES) })] })) : description && (_jsx("p", { className: `mt-0.5 text-sm ${colour} [&_mark]:rounded-[3px] [&_mark]:bg-accent-wash [&_mark]:px-0.5 [&_mark]:font-medium [&_mark]:text-fg line-clamp-2`, children: description })), meta && _jsx("p", { className: "mt-auto pt-1 text-xs text-subtle", children: meta })] })] }));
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
