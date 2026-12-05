import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { CARD } from './Card';
import { useLink } from './link';
export function Tile({ href, title, icon, description, meta, layout = 'tile' }) {
    const Link = useLink();
    const stacked = layout === 'tile';
    return (_jsxs("div", { className: `relative flex items-start gap-3 p-4 transition-press hover:shadow-popover focus-within:ring-2 focus-within:ring-accent ${CARD} ${stacked ? 'sm:flex-col sm:gap-2.5 sm:p-5' : ''}`, children: [icon && (_jsx("span", { className: "grid h-9 w-9 shrink-0 place-items-center rounded-field bg-accent-wash text-accent", "aria-hidden": true, children: icon })), _jsxs("div", { className: "w-full min-w-0 flex-1", children: [_jsx(Link, { href: href, className: "block truncate text-[15px] font-semibold text-fg outline-none after:absolute after:inset-0 after:rounded-card after:content-['']", children: title }), description && _jsx("p", { className: `mt-0.5 text-sm text-muted [&_mark]:rounded-[3px] [&_mark]:bg-accent-wash [&_mark]:px-0.5 [&_mark]:font-medium [&_mark]:text-fg ${stacked ? 'truncate' : 'line-clamp-2'}`, children: description }), meta && _jsx("p", { className: "mt-1 text-xs text-subtle", children: meta })] })] }));
}
