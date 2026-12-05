import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Card } from './Card';
export function SettingsCard({ icon, title, description, children }) {
    // Hikaru's password card has no icon and sets its description closer; the
    // two shapes are kept as Hikaru draws them.
    return (_jsxs(Card, { padding: "sm", className: "p-5", children: [icon ? (_jsxs("div", { className: "flex items-center gap-2", children: [icon, _jsx("h3", { className: "text-[15px] font-semibold text-fg", children: title })] })) : (_jsx("h3", { className: "text-[15px] font-semibold text-fg", children: title })), description && (_jsx("p", { className: `${icon ? 'mt-2' : 'mt-1'} text-[12.5px] text-subtle`, children: description })), children] }));
}
/** The framed list inside a settings card. `label` is its accessible name. */
export function RowList({ label, children }) {
    return (_jsx("ul", { "aria-label": label, className: "mt-4 divide-y divide-border rounded-card border border-border", children: children }));
}
export function Row({ primary, secondary, badges, detail, action, children }) {
    return (_jsx("li", { className: "flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-[13px]", children: children ?? (_jsxs(_Fragment, { children: [_jsxs("div", { className: "min-w-0 flex-1", children: [secondary !== undefined || badges ? (_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "font-medium text-fg", children: primary }), secondary !== undefined && _jsx("span", { className: "text-muted", children: secondary }), badges] })) : (_jsx("span", { className: "font-medium text-fg", children: primary })), detail && _jsx("p", { className: "mt-0.5 text-[12.5px] text-subtle", children: detail })] }), action] })) }));
}
