import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import { softBreaks } from './Toast';
const TONE = {
    info: { ground: 'bg-accent-wash', ink: 'text-accent', Icon: Info },
    success: { ground: 'bg-success-wash', ink: 'text-success', Icon: CheckCircle2 },
    warning: { ground: 'bg-warning-wash', ink: 'text-warning', Icon: AlertTriangle },
    danger: { ground: 'bg-danger-wash', ink: 'text-danger', Icon: XCircle },
};
/**
 * A message that belongs to the page: what holds for it ("these files are
 * read-only") or what an action on it came to (spec 0009). One box for both, as
 * in Primer, USWDS and Atlassian. For a result that needs no place on the page
 * there is the toast, for a field the text under it.
 *
 * Which message goes where: `docs/rules/messages.md`.
 *
 * The tone is in the icon and the ground, the words stay in the text colour. It
 * keeps 16px to whatever stands above and below it; block margins collapse, so
 * a neighbour's own distance does not add up.
 *
 * The words take the width of the box and not a reading width of their own: a
 * message is one or two sentences, and a cap left a single word on the second
 * line of a box with room beside it (spec 0009, "The width of the words"). Where
 * they wrap, `text-pretty` keeps the last line from being one word.
 *
 * Words and buttons beside each other share one middle, whichever of the two is
 * higher. The icon stays on the first line, also in a box of several: that is
 * where reading starts, and Primer and Carbon do the same (spec 0009). With one
 * line that is the middle of the box.
 *
 * The box decides and not the window: in a side column on a wide screen the
 * buttons left the words a letter's width (#80). They take half of the box at
 * most, and long labels stand under each other there.
 */
export function Notice({ tone = 'info', role, action, children, ref }) {
    const { ground, ink, Icon } = TONE[tone];
    return (_jsx("div", { ref: ref, role: role, "data-notice": tone, className: `@container my-4 w-full scroll-my-4 rounded-field px-3.5 py-2.5 text-sm text-fg first:mt-0 last:mb-0 ${ground}`, children: _jsxs("div", { className: "flex flex-col gap-3 @lg:flex-row @lg:items-center @lg:justify-between", children: [_jsxs("div", { className: "flex min-w-0 items-start gap-2", children: [_jsx(Icon, { className: `mt-0.5 h-4 w-4 shrink-0 ${ink}`, "aria-hidden": true }), _jsx("div", { className: "min-w-0 text-pretty break-words", children: typeof children === 'string' ? softBreaks(children) : children })] }), action && _jsx("div", { className: "flex shrink-0 flex-wrap gap-2 @lg:max-w-1/2 @lg:justify-end", children: action })] }) }));
}
