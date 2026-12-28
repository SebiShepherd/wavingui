import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CopyButton } from './CopyButton';
import { useLabels } from './labels';

/**
 * Long-form text from trusted HTML: documentation pages a product renders from
 * Markdown on its server (spec 0005).
 *
 * **Trusted HTML only.** The kit does not sanitise. The product renders text
 * it wrote itself, and its CSP forbids inline scripts and handlers; content a
 * person typed must be sanitised before it reaches this.
 *
 * Every code block gets a `CopyButton`, shown at all times rather than on
 * hover so keyboard and touch find it. The block itself takes focus so it can
 * be scrolled from the keyboard. The buttons are added here rather than by the
 * product's renderer, so the words come from the kit's labels and the click
 * needs no inline handler.
 */
export function Prose({ html, label, className = '' }: { readonly html: string; readonly label?: string; readonly className?: string }) {
  const labels = useLabels();
  const ref = useRef<HTMLDivElement>(null);
  /** One frame per code block, and the code a press copies: as written, without its last newline. */
  const [blocks, setBlocks] = useState<readonly { readonly frame: Element; readonly code: string }[]>([]);

  useLayoutEffect(() => {
    setBlocks(
      Array.from(ref.current?.querySelectorAll('pre') ?? [], (pre) => {
        let frame = pre.parentElement!;
        if (!frame.classList.contains('prose-code')) {
          frame = document.createElement('div');
          frame.className = 'prose-code';
          pre.replaceWith(frame);
          frame.append(pre);
          pre.tabIndex = 0;
        }
        return { frame, code: (pre.textContent ?? '').replace(/\n$/, '') };
      }),
    );
  }, [html]);

  return (
    <>
      <div ref={ref} aria-label={label} className={`prose ${className}`} dangerouslySetInnerHTML={{ __html: html }} />
      {blocks.map(({ frame, code }, i) => createPortal(<CopyButton value={code} label={labels.copyCode} className="prose-copy h-8! w-8!" />, frame, String(i)))}
    </>
  );
}
