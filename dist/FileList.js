import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { File, Folder } from 'lucide-react';
import { useLabels } from './labels';
import { useLink } from './link';
import { SkeletonBar, useDelayedFlag } from './Skeleton';
import { KindTile } from './Tile';
import { softBreaks } from './Toast';
const STATE = 'px-4 py-10 text-center text-[13px] text-muted';
const AREA = {
    icon: '[grid-area:icon] @2xl:[grid-area:auto]',
    name: '[grid-area:name] @2xl:[grid-area:auto]',
    meta: '[grid-area:meta] @2xl:contents',
    actions: '[grid-area:actions] @2xl:[grid-area:auto]',
};
export function FileList({ label, entries, loading = false, error, empty }) {
    const labels = useLabels();
    const Link = useLink();
    const showSkeleton = useDelayedFlag(loading);
    let body;
    if (error)
        body = (_jsx("div", { role: "alert", className: STATE, children: error }));
    else if (loading)
        body = showSkeleton ? (_jsxs("div", { "aria-busy": "true", children: [_jsxs("span", { className: "sr-only", children: [label, ", ", labels.loading] }), Array.from({ length: 3 }, (_, index) => (_jsxs("div", { "aria-hidden": true, className: "flex items-center gap-3 border-t border-border px-4 py-3 first:border-t-0", children: [_jsx("span", { className: "skeleton h-8 w-8 shrink-0 rounded-field" }), _jsx(SkeletonBar, { width: index % 2 ? 'w-2/5' : 'w-3/5', delay: index * 150 })] }, index)))] })) : null;
    else if (entries.length === 0)
        body = _jsx("div", { className: STATE, children: empty });
    else
        body = (_jsx("ul", { "aria-label": label, className: "divide-y divide-border @2xl:grid @2xl:grid-cols-[2rem_minmax(0,1fr)_auto_auto_auto] @2xl:gap-x-4", children: entries.map((entry) => {
                const name = softBreaks(entry.name);
                return (_jsxs("li", { className: "grid grid-cols-[2rem_minmax(0,1fr)] items-start gap-x-3 gap-y-1 px-4 py-3 text-[13px] [grid-template-areas:'icon_name'_'._meta'_'._actions'] @2xl:col-span-full @2xl:grid-cols-subgrid @2xl:items-center @2xl:[grid-template-areas:none]", children: [_jsx("span", { className: AREA.icon, children: _jsx(KindTile, { label: entry.kind === 'folder' ? labels.folder : labels.file, children: entry.kind === 'folder' ? (_jsx(Folder, { className: "h-4 w-4", "aria-hidden": true })) : (_jsx(File, { className: "h-4 w-4", "aria-hidden": true })) }) }), _jsx("span", { className: `${AREA.name} min-w-0 py-1.5 font-medium break-words text-fg`, children: entry.href ? (_jsx(Link, { href: entry.href, className: "rounded hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent", children: name })) : (name) }), _jsxs("span", { className: `${AREA.meta} flex flex-wrap gap-x-3 text-muted tabular-nums`, children: [_jsx("span", { className: "whitespace-nowrap empty:hidden @2xl:text-end @2xl:empty:block", children: entry.size !== undefined && (_jsxs(_Fragment, { children: [_jsxs("span", { className: "sr-only", children: [labels.size, " "] }), entry.size] })) }), _jsx("span", { children: entry.modified !== undefined && (_jsxs(_Fragment, { children: [_jsxs("span", { className: "sr-only", children: [labels.modified, " "] }), entry.modified] })) })] }), _jsx("span", { className: `${AREA.actions} flex flex-wrap items-center gap-1 @2xl:justify-end`, children: entry.actions })] }, entry.key));
            }) }));
    return _jsx("div", { className: "@container rounded-card border border-border", children: body });
}
