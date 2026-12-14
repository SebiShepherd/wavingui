import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import { useLabels } from './labels';
import { SkeletonBar, useDelayedFlag } from './Skeleton';
const CELL = 'px-4 py-3 align-middle';
const alignClass = (align) => (align === 'end' ? 'text-end' : 'text-start');
export function Table({ label, captionVisible = false, columns, rows, rowKey, defaultSort, loading = false, error, empty, className, }) {
    const captionId = useId();
    const labels = useLabels();
    const [sort, setSort] = useState(defaultSort);
    const showSkeleton = useDelayedFlag(loading);
    const sorted = useMemo(() => {
        const column = sort && columns.find((c) => c.key === sort.key);
        if (!sort || !column?.sort)
            return rows;
        const compare = column.sort;
        const factor = sort.direction === 'ascending' ? 1 : -1;
        return [...rows].sort((a, b) => factor * compare(a, b));
    }, [rows, columns, sort]);
    const toggle = (key) => setSort((current) => current?.key === key
        ? { key, direction: current.direction === 'ascending' ? 'descending' : 'ascending' }
        : { key, direction: 'ascending' });
    // One row spanning every column, for the states that replace the body (TB6).
    const replace = (content, role) => (_jsx("tr", { children: _jsx("td", { colSpan: columns.length, className: "px-4 py-10 text-center text-muted", children: _jsx("div", { role: role, children: content }) }) }));
    let body;
    if (error)
        body = replace(error, 'alert');
    else if (loading)
        body = showSkeleton
            ? Array.from({ length: 3 }, (_, index) => (_jsx("tr", { className: "border-t border-border", "aria-hidden": true, children: columns.map((column, at) => (_jsx("td", { className: CELL, children: _jsx(SkeletonBar, { width: at === 0 ? 'w-3/5' : 'w-4/5', delay: at * 150 }) }, column.key))) }, index)))
            : null;
    else if (sorted.length === 0)
        body = replace(empty);
    else
        body = sorted.map((row) => (_jsx("tr", { className: "border-t border-border", children: columns.map((column) => {
                const Cell = column.rowHeader ? 'th' : 'td';
                return (_jsx(Cell, { scope: column.rowHeader ? 'row' : undefined, className: `${CELL} ${alignClass(column.align)} font-normal ${column.wrap ? 'break-words' : 'whitespace-nowrap'}`, children: column.align === 'end' ? _jsx("div", { className: "flex justify-end", children: column.cell(row) }) : column.cell(row) }, column.key));
            }) }, rowKey(row))));
    return (_jsx("div", { role: "region", "aria-labelledby": captionId, "aria-busy": loading || undefined, 
        // Focusable so a keyboard can scroll it when it is wider than the screen.
        tabIndex: 0, 
        // `relative`: the visually hidden header text is absolutely positioned and
        // would otherwise escape the scroller and widen the page.
        className: `relative overflow-x-auto rounded-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${className ?? ''}`, children: _jsxs("table", { className: "w-full border-collapse text-[14px] text-fg", children: [_jsxs("caption", { id: captionId, className: captionVisible ? 'px-4 pb-2 text-start text-[15px] font-semibold' : 'sr-only', children: [label, loading && showSkeleton ? _jsxs("span", { className: "sr-only", children: [", ", labels.loading] }) : null] }), columns.some((column) => column.width) && (_jsx("colgroup", { children: columns.map((column) => (_jsx("col", { style: column.width ? { width: column.width } : undefined }, column.key))) })), _jsx("thead", { children: _jsx("tr", { children: columns.map((column) => {
                            const active = sort?.key === column.key ? sort.direction : undefined;
                            const Mark = active === 'ascending' ? ArrowUp : active === 'descending' ? ArrowDown : ChevronsUpDown;
                            return (_jsx("th", { scope: "col", "aria-sort": active, className: `px-4 py-2 text-[12px] font-medium whitespace-nowrap text-muted ${alignClass(column.align)}`, children: column.headerHidden ? (_jsx("span", { className: "sr-only", children: column.header })) : column.sort ? (_jsxs("button", { type: "button", onClick: () => toggle(column.key), className: "inline-flex min-h-6 items-center gap-1 rounded hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent", children: [column.header, _jsx(Mark, { "aria-hidden": true, size: 14, className: active ? 'text-fg' : 'opacity-60' })] })) : (column.header) }, column.key));
                        }) }) }), _jsx("tbody", { children: body })] }) }));
}
