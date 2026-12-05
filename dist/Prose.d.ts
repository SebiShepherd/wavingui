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
export declare function Prose({ html, label, className }: {
    readonly html: string;
    readonly label?: string;
    readonly className?: string;
}): import("react").JSX.Element;
