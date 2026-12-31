import type { Page } from '@playwright/test';

/** One piece of text as it is painted. */
export interface PaintedText {
  readonly text: string;
  /** Font size in CSS pixels. */
  readonly size: number;
  /** Read rather than glanced at: it ends as a sentence, or takes more than one line. */
  readonly sentence: boolean;
  /** Characters in its fullest line, an average line where it wraps. */
  readonly perLine: number;
  /** In a `Notice`, whose words take the width of the box (spec 0009). */
  readonly notice: boolean;
}

/** Every text on the page outside long-form prose and code, with the size it is painted in. */
export function textSizes(page: Page, root = 'body'): Promise<PaintedText[]> {
  return page.evaluate((selector) => {
    const out: PaintedText[] = [];
    const seen = new Set<Element>();
    const walker = document.createTreeWalker(document.querySelector(selector)!, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const host = node.parentElement!;
      if (!node.textContent?.trim() || host.closest('.prose, .sr-only, script, style, option, [aria-hidden=true]') || !host.checkVisibility({ visibilityProperty: true })) continue;
      // The paragraph is the unit: a link or a bold word in it is not a text of its own.
      let block = host;
      while (block.parentElement && getComputedStyle(block).display === 'inline') block = block.parentElement;
      if (seen.has(block)) continue;
      seen.add(block);
      const range = document.createRange();
      range.selectNodeContents(block);
      const lines = new Set([...range.getClientRects()].filter((r) => r.width > 2).map((r) => Math.round(r.bottom / 4))).size;
      if (!lines) continue;
      const text = block.textContent!.trim().replace(/\s+/g, ' ');
      out.push({ text: text.slice(0, 90), size: parseFloat(getComputedStyle(host).fontSize), sentence: /[.!?]$/.test(text) && text.includes(' '), perLine: Math.round(text.length / lines), notice: !!host.closest('[data-notice]') });
    }
    return out;
  }, root);
}
