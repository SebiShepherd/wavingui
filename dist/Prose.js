import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from 'react';
import { useLabels } from './labels';
/**
 * Long-form text from trusted HTML: documentation pages a product renders from
 * Markdown on its server (spec 0005).
 *
 * **Trusted HTML only.** The kit does not sanitise. The product renders text
 * it wrote itself, and its CSP forbids inline scripts and handlers; content a
 * person typed must be sanitised before it reaches this.
 *
 * Every code block gets a copy button: a real button with a fixed name, shown
 * at all times rather than on hover so keyboard and touch find it, and the
 * result announced in one polite live region. The block itself takes focus
 * so it can be scrolled from the keyboard. The buttons are added here rather
 * than by the product's renderer, so the words come from the kit's labels and
 * the click needs no inline handler.
 */
// lucide "copy" and "check", inline so the kit adds no runtime icon dependency here.
const COPY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>';
const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
export function Prose({ html, label, className = '' }) {
    const labels = useLabels();
    const ref = useRef(null);
    const [said, setSaid] = useState('');
    useEffect(() => {
        const root = ref.current;
        if (!root)
            return;
        for (const pre of root.querySelectorAll('pre')) {
            if (pre.parentElement?.classList.contains('prose-code'))
                continue;
            const frame = document.createElement('div');
            frame.className = 'prose-code';
            pre.replaceWith(frame);
            frame.append(pre);
            pre.tabIndex = 0;
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'prose-copy';
            button.setAttribute('aria-label', labels.copyCode);
            button.innerHTML = COPY;
            frame.append(button);
        }
    }, [html, labels.copyCode]);
    const onClick = async (event) => {
        const button = event.target.closest('.prose-copy');
        const code = button?.parentElement?.querySelector('pre')?.textContent;
        if (!button || code == null)
            return;
        try {
            await navigator.clipboard.writeText(code.replace(/\n$/, ''));
            // Seen as well as heard: the glyph turns into a tick for two seconds.
            button.innerHTML = CHECK;
            button.setAttribute('aria-label', labels.copied);
            setTimeout(() => {
                button.innerHTML = COPY;
                button.setAttribute('aria-label', labels.copyCode);
            }, 2000);
            setSaid('');
            // A new string each time, so a second copy is announced again.
            requestAnimationFrame(() => setSaid(labels.copied));
        }
        catch {
            setSaid(labels.notCopied);
        }
    };
    return (_jsxs(_Fragment, { children: [_jsx("div", { ref: ref, "aria-label": label, className: `prose ${className}`, onClick: onClick, dangerouslySetInnerHTML: { __html: html } }), _jsx("span", { role: "status", "aria-live": "polite", className: "sr-only", children: said })] }));
}
