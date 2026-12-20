import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ChevronRight } from 'lucide-react';
import { useLink } from './link';
import { softBreaks } from './Toast';
export function Breadcrumb({ label, items }) {
    const Link = useLink();
    const last = items.length - 1;
    const folds = items.length > 3;
    const separator = _jsx(ChevronRight, { "aria-hidden": true, className: "h-3.5 w-3.5 shrink-0 text-subtle" });
    return (_jsx("nav", { "aria-label": label, className: "@container min-w-0", children: _jsx("ol", { className: "flex flex-wrap items-center gap-x-1 gap-y-0.5 text-[13px]", children: items.map((item, i) => (_jsxs("li", { className: `min-w-0 items-center gap-1 ${folds && i > 0 && i < last - 1 ? 'hidden @lg:flex' : 'flex'}`, children: [i > 0 && separator, i === last ? (_jsx("span", { "aria-current": "page", className: "min-w-0 font-medium break-words text-fg", children: softBreaks(item.label) })) : (_jsx(Link, { href: item.href, className: "inline-flex min-h-6 min-w-0 items-center rounded break-words text-muted hover:text-fg hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent", children: _jsx("span", { className: "min-w-0", children: softBreaks(item.label) }) })), folds && i === 0 && (_jsxs("span", { "aria-hidden": true, className: "flex items-center gap-1 @lg:hidden", children: [separator, _jsx("span", { className: "text-subtle", children: "\u2026" })] }))] }, i))) }) }));
}
