import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { File, Folder } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Checkbox } from './Checkbox';
import { useLabels } from './labels';
import { useLink } from './link';
import { useAnyModalOpen } from './modal';
import { SkeletonBar, useDelayedFlag } from './Skeleton';
import { KindTile } from './Tile';
import { softBreaks } from './Toast';
const STATE = 'px-4 py-10 text-center text-sm text-muted';
const AREA = {
    box: '[grid-area:box] @2xl:[grid-area:auto]',
    icon: '[grid-area:icon] @2xl:[grid-area:auto]',
    name: '[grid-area:name] @2xl:[grid-area:auto]',
    meta: '[grid-area:meta] @2xl:contents',
    actions: '[grid-area:actions] @2xl:[grid-area:auto]',
};
/** Two sets each, never a base plus an override (`field.ts`). */
const COLUMNS = {
    plain: '@2xl:grid-cols-[auto_minmax(0,1fr)_auto_auto_auto]',
    boxed: '@2xl:grid-cols-[auto_auto_minmax(0,1fr)_auto_auto_auto]',
};
const ROW = {
    plain: "grid-cols-[2rem_minmax(0,1fr)] [grid-template-areas:'icon_name'_'._meta'_'._actions']",
    boxed: "grid-cols-[1rem_2rem_minmax(0,1fr)] [grid-template-areas:'box_icon_name'_'._._meta'_'._._actions']",
};
/** The box is 16px, what a finger has to hit 44 (WCAG 2.5.5): the room around it belongs to it. */
const BOX = 'flex h-8 items-center [&_input]:relative [&_label]:before:absolute [&_label]:before:-inset-2 [&_label]:before:content-[""]';
export function FileList({ label, entries, loading = false, error, empty, selection }) {
    const labels = useLabels();
    const Link = useLink();
    const showSkeleton = useDelayedFlag(loading);
    const modal = useAnyModalOpen();
    /** The box pressed last, where a range begins. */
    const from = useRef(null);
    const selectable = entries.filter((entry) => entry.selectable !== false).map((entry) => entry.key);
    const count = selection ? selectable.filter((key) => selection.keys.has(key)).length : 0;
    const all = count > 0 && count === selectable.length;
    // Escape belongs to an open dialog first.
    const clear = selection?.onChange;
    useEffect(() => {
        if (!clear || count === 0 || modal)
            return;
        const onKeyDown = (event) => {
            if (event.key === 'Escape' && !event.defaultPrevented)
                clear(new Set());
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [clear, count, modal]);
    const toggle = (key, event) => {
        if (!selection)
            return;
        const next = new Set(selection.keys);
        const start = from.current === null ? -1 : selectable.indexOf(from.current);
        const end = selectable.indexOf(key);
        const range = event.nativeEvent.shiftKey && start >= 0;
        // A range takes the state of the box that ended it, as Gmail's and Finder's do.
        for (const one of range ? selectable.slice(Math.min(start, end), Math.max(start, end) + 1) : [key])
            if (event.target.checked)
                next.add(one);
            else
                next.delete(one);
        from.current = key;
        selection.onChange(next);
    };
    const toggleAll = () => selection?.onChange(new Set(all ? [] : selectable));
    let body;
    if (error)
        body = (_jsx("div", { role: "alert", className: STATE, children: error }));
    else if (loading)
        body = showSkeleton ? (_jsxs("div", { "aria-busy": "true", children: [_jsxs("span", { className: "sr-only", children: [label, ", ", labels.loading] }), Array.from({ length: 3 }, (_, index) => (_jsxs("div", { "aria-hidden": true, className: "flex items-center gap-3 border-t border-border px-4 py-3 first:border-t-0", children: [_jsx("span", { className: "skeleton h-8 w-8 shrink-0 rounded-field" }), _jsx(SkeletonBar, { width: index % 2 ? 'w-2/5' : 'w-3/5', delay: index * 150 })] }, index)))] })) : null;
    else if (entries.length === 0)
        body = _jsx("div", { className: STATE, children: empty });
    else
        body = (_jsx("ul", { "aria-label": label, className: `divide-y divide-border @2xl:grid @2xl:gap-x-4 ${COLUMNS[selection ? 'boxed' : 'plain']}`, children: entries.map((entry) => {
                const name = softBreaks(entry.name);
                return (_jsxs("li", { className: `grid items-start gap-x-3 gap-y-1 px-4 py-3 text-sm @2xl:col-span-full @2xl:grid-cols-subgrid @2xl:items-center @2xl:[grid-template-areas:none] ${ROW[selection ? 'boxed' : 'plain']} ${selection?.keys.has(entry.key) ? 'bg-accent-wash last:rounded-b-card' : ''}`, children: [selection && (_jsx("span", { className: `${AREA.box} ${BOX}`, children: entry.selectable !== false && (_jsx(Checkbox, { checked: selection.keys.has(entry.key), onChange: (event) => toggle(entry.key, event), label: labels.selectEntry(entry.name) })) })), _jsx("span", { className: AREA.icon, children: _jsx(KindTile, { label: entry.kind === 'folder' ? labels.folder : labels.file, children: entry.kind === 'folder' ? (_jsx(Folder, { className: "h-4 w-4", "aria-hidden": true })) : (_jsx(File, { className: "h-4 w-4", "aria-hidden": true })) }) }), _jsx("span", { className: `${AREA.name} min-w-0 py-1.5 font-medium break-words text-fg`, children: entry.href ? (_jsx(Link, { href: entry.href, className: "rounded hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent", children: name })) : (name) }), _jsxs("span", { className: `${AREA.meta} flex flex-wrap gap-x-3 text-muted tabular-nums`, children: [_jsx("span", { className: "whitespace-nowrap empty:hidden @2xl:text-end @2xl:empty:block", children: entry.size !== undefined && (_jsxs(_Fragment, { children: [_jsxs("span", { className: "sr-only", children: [labels.size, " "] }), entry.size] })) }), _jsx("span", { children: entry.modified !== undefined && (_jsxs(_Fragment, { children: [_jsxs("span", { className: "sr-only", children: [labels.modified, " "] }), entry.modified] })) })] }), _jsx("span", { inert: count > 0, className: `${AREA.actions} flex flex-wrap items-center gap-1 @2xl:justify-end ${count > 0 ? 'opacity-40' : ''}`, children: entry.actions })] }, entry.key));
            }) }));
    return (_jsxs("div", { className: "@container rounded-card border border-border", children: [selection && selectable.length > 0 && !error && !loading && (_jsxs("div", { className: "flex min-h-11 items-center border-b border-border px-4 text-sm text-muted", children: [_jsx("span", { className: BOX, children: _jsx(Checkbox, { checked: all, someChecked: count > 0, onChange: toggleAll, label: labels.selectAll }) }), _jsx("span", { "aria-hidden": true, onClick: toggleAll, className: "ml-3 cursor-pointer select-none", children: labels.selectAll })] })), body, selection && (_jsx("span", { role: "status", className: "sr-only", children: count > 0 && labels.selected(count, selectable.length) }))] }));
}
