import type { Page } from '@playwright/test';

/** One text that stands directly above or below a field, as it is painted. */
export interface FieldGap {
  /** The field: its id, accessible name or placeholder. */
  readonly field: string;
  readonly side: 'above' | 'below';
  readonly text: string;
  /** Whether the text is the field's own by markup: its label, or named in aria-describedby. */
  readonly bound: boolean;
  /** Lines the text takes at this width. */
  readonly lines: number;
  /** Above: last baseline to the field's edge. Below: the field's edge to the top of the first capitals. */
  readonly distance: number;
  /** The empty band between two lines of the same text: line height less cap height, so baseline to capitals. */
  readonly lineGap: number;
  /** Above only: from the text's capitals up to whatever stands over it, null when nothing does. */
  readonly group: number | null;
}

/**
 * How far the text above and below each field stands from it, against the
 * distance between the text's own lines.
 *
 * Both are measured between the same two things, a baseline and the next edge,
 * so they compare: a class name does not say what is painted, and a margin on
 * an inline label is written and ignored. The line boxes come from the browser,
 * the baseline and cap height from the font's own metrics.
 *
 * @param root what to look at: the page, or the dialog that is open
 */
export function fieldGaps(page: Page, root = 'body'): Promise<FieldGap[]> {
  return page.evaluate((selector) => {
    interface Line {
      readonly host: Element;
      readonly text: string;
      readonly left: number;
      readonly right: number;
      readonly capTop: number;
      readonly baseline: number;
      readonly lineGap: number;
    }
    const scope = document.querySelector(selector);
    if (!scope) throw new Error(`nothing matches ${selector}`);
    const pen = document.createElement('canvas').getContext('2d')!;
    const px = (value: string) => parseFloat(value) || 0;
    const block = (el: Element): Element => {
      let at = el;
      while (at.parentElement && getComputedStyle(at).display === 'inline') at = at.parentElement;
      return at;
    };

    const lines: Line[] = [];
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const host = node.parentElement!;
      if (!node.textContent?.trim() || host.closest('button, option, select, textarea, script, style')) continue;
      if (!host.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
      const style = getComputedStyle(host);
      pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const font = pen.measureText('H');
      const pitch = Math.max(px(style.lineHeight), px(getComputedStyle(block(host)).lineHeight)) || font.fontBoundingBoxAscent + font.fontBoundingBoxDescent;
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const rect of range.getClientRects()) {
        // A one pixel box is text for screen readers only.
        if (rect.width < 2 || rect.height < 2 || (host.closest('.sr-only') && !host.closest('.not-sr-only'))) continue;
        const baseline = rect.bottom - font.fontBoundingBoxDescent;
        lines.push({ host, text: node.textContent.trim(), left: rect.left, right: rect.right, capTop: baseline - font.actualBoundingBoxAscent, baseline, lineGap: pitch - font.actualBoundingBoxAscent });
      }
    }

    const fields = [...scope.querySelectorAll('input:not([type=checkbox], [type=radio], [type=file], [type=hidden]), select, textarea')]
      .filter((el) => el.checkVisibility() && el.getBoundingClientRect().height > 2)
      .map((el) => {
        // A pill draws the edge around the bare input inside it.
        let edge = el;
        while (edge.parentElement && edge !== scope && px(getComputedStyle(edge).borderTopWidth) === 0) edge = edge.parentElement;
        return { el: el as HTMLInputElement, box: (px(getComputedStyle(edge).borderTopWidth) ? edge : el).getBoundingClientRect() };
      });
    const buttons = [...scope.querySelectorAll('button, a')].map((el) => el.getBoundingClientRect()).filter((r) => r.height > 0);

    const out: FieldGap[] = [];
    const round = (value: number) => Math.round(value * 10) / 10;
    for (const { el, box } of fields) {
      const name = el.id || el.getAttribute('aria-label') || el.placeholder || el.value;
      const over = (r: { left: number; right: number }) => r.left < box.right && r.right > box.left;
      const inside = (l: Line) => l.baseline > box.top && l.capTop < box.bottom;
      const near = lines.filter((l) => over(l) && !inside(l));
      const others = [...fields.filter((f) => f.el !== el).map((f) => f.box), ...buttons].filter(over);
      /** Every line of the paragraph the line belongs to, words in bold or code with it. */
      const paragraph = (l: Line) => near.filter((other) => block(other.host) === block(l.host));
      const count = (all: Line[]) => new Set(all.map((l) => Math.round(l.baseline))).size;
      const label = (all: Line[]) => all.map((l) => l.text).filter((t, i, seen) => seen.indexOf(t) === i).join(' ').slice(0, 70);

      const mine = [...(el.labels ?? []), ...(el.getAttribute('aria-describedby') ?? '').split(' ').map((id) => document.getElementById(id))];
      const bound = (all: Line[]) => all.some((l) => mine.some((node) => node?.contains(l.host)));

      const above = near.filter((l) => l.baseline <= box.top + 1).sort((a, b) => b.baseline - a.baseline)[0];
      if (above && !others.some((r) => r.bottom > above.baseline && r.bottom <= box.top)) {
        const own = paragraph(above).filter((l) => l.baseline <= box.top + 1);
        const top = Math.min(...own.map((l) => l.capTop));
        const higher = [...near.filter((l) => !own.includes(l) && l.baseline <= top).map((l) => l.baseline), ...others.filter((r) => r.bottom <= top + 1).map((r) => r.bottom)];
        out.push({ field: name, side: 'above', text: label(own), bound: bound(own), lines: count(own), distance: round(box.top - above.baseline), lineGap: round(above.lineGap), group: higher.length ? round(top - Math.max(...higher)) : null });
      }
      const below = near.filter((l) => l.capTop >= box.bottom - 1).sort((a, b) => a.capTop - b.capTop)[0];
      if (below && !others.some((r) => r.top < below.capTop && r.top >= box.bottom)) {
        const own = paragraph(below);
        out.push({ field: name, side: 'below', text: label(own), bound: bound(own), lines: count(own), distance: round(below.capTop - box.bottom), lineGap: round(below.lineGap), group: null });
      }
    }
    return out;
  }, root);
}
