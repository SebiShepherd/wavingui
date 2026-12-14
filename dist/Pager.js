import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';
import { useLabels } from './labels';
/**
 * The bar under a paged list: which entries are shown, and one step either
 * way (spec 0007, WavingPanel v2 P1). Nothing when everything fits on one
 * page. Newest first is the order it is named for, the log it was made for;
 * the words come from `LabelsProvider`, so a product calls the steps what its
 * list needs. A step that leads nowhere is disabled, not hidden, so the other
 * one keeps its place.
 */
export function Pager({ offset, pageSize, total, onNewer, onOlder }) {
    const labels = useLabels();
    if (total <= pageSize)
        return null;
    const last = Math.min(offset + pageSize, total);
    return (_jsxs("nav", { "aria-label": labels.pagination, className: "flex flex-wrap items-center justify-between gap-x-4 gap-y-2", children: [_jsx("p", { "aria-live": "polite", className: "text-[13.5px] text-muted", children: labels.pagerRange(offset + 1, last, total) }), _jsxs("div", { className: "ml-auto flex items-center gap-2", children: [_jsxs(Button, { size: "sm", onClick: onNewer, disabled: offset <= 0, children: [_jsx(ChevronLeft, { className: "h-4 w-4", "aria-hidden": true }), labels.newer] }), _jsxs(Button, { size: "sm", onClick: onOlder, disabled: last >= total, children: [labels.older, _jsx(ChevronRight, { className: "h-4 w-4", "aria-hidden": true })] })] })] }));
}
