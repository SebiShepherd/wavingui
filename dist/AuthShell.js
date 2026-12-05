import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { BrandMark } from './BrandMark';
export function AuthShell({ mark, wordmark, foot, children }) {
    return (_jsx("div", { className: "grid min-h-screen place-items-center bg-bg px-4", children: _jsxs("div", { className: "pop-in w-full max-w-[400px]", children: [_jsxs("div", { className: "mb-7 flex flex-col items-center gap-3", children: [_jsx(BrandMark, { mark: mark, size: "lg" }), _jsx("span", { className: "text-[22px] font-semibold tracking-[0.25em] text-fg", children: wordmark })] }), children, _jsx("p", { className: "mt-6 text-center text-xs text-subtle", children: foot })] }) }));
}
/** The card the forms sit in, so every step has one edge and one shadow. */
export const AUTH_CARD = 'space-y-4 rounded-[18px] border border-border bg-surface p-6 shadow-card';
