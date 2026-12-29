import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Card } from './Card';
export function SettingsCard({ icon, title, description, children }) {
    // Hikaru's password card has no icon and sets its description closer; the
    // two shapes are kept as Hikaru draws them.
    return (_jsxs(Card, { padding: "sm", className: "p-5", children: [icon ? (_jsxs("div", { className: "flex items-center gap-2", children: [icon, _jsx("h3", { className: "text-base font-semibold text-fg", children: title })] })) : (_jsx("h3", { className: "text-base font-semibold text-fg", children: title })), description && (_jsx("p", { className: `${icon ? 'mt-2' : 'mt-1'} max-w-read text-pretty text-sm text-subtle`, children: description })), children] }));
}
/** The framed list inside a settings card. `label` is its accessible name. */
export function RowList({ label, children }) {
    return (_jsx("ul", { "aria-label": label, className: "@container mt-4 divide-y divide-border rounded-card border border-border", children: children }));
}
/**
 * On a phone the labels wrap as whole words onto further lines instead of one
 * label folding into a column beside the others, and the action holds the top
 * of the row rather than floating in the middle of a taller one (wavingui#17).
 * From a list 384px wide (`@sm`, a container query on `RowList`) the row is
 * Hikaru's: one line, everything centred. The list's width decides rather than
 * the window's, because a narrow column on a wide screen is the same case.
 */
export function Row({ primary, secondary, badges, detail, action, leading, trailing, actionAlign = 'start', children }) {
    return (
    // A leading tile is 32px on a line of 20px, so on the stacked row it would stand 6px from the
    // line above, where the last control keeps 12px to the one below: the row begins 6px lower.
    _jsx("li", { className: `flex flex-wrap items-start gap-x-4 gap-y-1 px-4 py-3 text-sm @sm:items-center ${leading ? 'pt-[18px] @sm:pt-3' : ''}`, children: children ?? (_jsxs(_Fragment, { children: [leading && _jsx("div", { className: "flex h-5 shrink-0 items-center", children: leading }), _jsxs("div", { className: `flex-1 ${trailing ? '' : 'min-w-0'}`, children: [secondary !== undefined || badges ? (_jsxs("div", { className: "flex flex-wrap items-center gap-x-2 gap-y-0.5", children: [_jsx("span", { className: "font-medium text-fg", children: primary }), secondary !== undefined && _jsx("span", { className: "text-muted", children: secondary }), badges] })) : (_jsx("span", { className: "font-medium text-fg", children: primary })), detail && _jsx("p", { className: "mt-0.5 text-sm text-subtle", children: detail })] }), trailing && _jsx("div", { className: "ml-auto flex h-5 shrink-0 items-center", children: trailing }), action && (_jsx("div", { className: `w-full @sm:w-auto ${actionAlign === 'end' ? 'flex justify-end' : ''}`, children: action }))] })) }));
}
