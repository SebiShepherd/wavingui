# Spec 0005: long-form text, for documentation pages

Status: **derived, not separately approved.** The need is WavingPanel spec v1,
rows M9 and M10, approved on SebiShepherd/WavingPanel pull request 13: an
operations wiki whose pages are Markdown, read in the panel. Section 9 of that
spec lists what the kit lacked for it: Markdown rendering, a long-form text
style, a code block. Hikaru has no Markdown rendering to lift (checked
2026-12-05), so this is new in the kit and follows the references below.

## Rows

| Row | Kit export | What it does |
| --- | --- | --- |
| PR1 | `.prose` in `wavingui.css` | Styles headings, paragraphs, lists, links, quotes, rules, inline code, tables and code blocks inside one container. Element selectors under `:where()`, in the components layer, so any utility class still wins. |
| PR2 | `Prose` | Renders trusted HTML in a `.prose` container and gives every code block a frame, `tabindex="0"` and a copy button. |
| PR3 | three words in `Labels` | `copyCode`, `copied`, `notCopied`. |

## Measurements, and where they come from

- **Measure 65ch**, from Tailwind Typography's default; within the 80 characters
  of WCAG 1.4.8. Line height 1.6, left aligned, sizes in em of a 15px body.
- **Headings 2, 1.5, 1.25 and 1em**, the second level ruled underneath; inline
  code at 85%; code blocks with 16px padding and line height 1.45: Primer's
  Markdown body.
- **Tables and code blocks scroll sideways** inside the column, as Primer's
  tables do; WCAG 1.4.10 lists both as content that may need two dimensions.
- Colours, radii and shadows are the kit's tokens, so the dark theme follows.

## The copy button

- A real `<button>` with a fixed accessible name, as the APG button pattern
  and GitHub's clipboard-copy-element do.
- Visible at all times, top right of the block, not only on hover: a hover-only
  control is hidden from touch, and keyboard users need to see where focus is.
  Docusaurus and Expressive Code show theirs on hover; this is the deliberate
  divergence, for the phone.
- The result is announced in one polite live region per `Prose` (WCAG 4.1.3),
  re-set on every copy so a second copy is announced again.
- `navigator.clipboard.writeText`, which needs a secure context; a refusal
  announces `notCopied`. The trailing newline of the block is dropped.
- The buttons are added by the component after render, not by the product's
  renderer: the words come from the kit's labels and the click is handled by
  delegation, with no inline handler a strict CSP would block.

## Trust

`Prose` does not sanitise. It is for text the product wrote itself (the wiki is
a repository the operator's agent writes). Anything a person types goes through
a sanitiser before it reaches `Prose`; that sanitiser is not part of this spec.

## Not in this change

Syntax highlighting (shell commands read fine without it), a table of contents,
heading anchors, and editing. WavingPanel adopts `Prose` in its packet 0005.

## Reference

- Tailwind Typography, styles: https://raw.githubusercontent.com/tailwindlabs/tailwindcss-typography/main/src/styles.js, read 2026-12-05
- Primer CSS, Markdown sources: https://raw.githubusercontent.com/primer/css/main/src/markdown/index.scss, read 2026-12-05
- shadcn/ui, Typeset: https://ui.shadcn.com/docs/typeset, read 2026-12-05
- Docusaurus, CopyButton: https://raw.githubusercontent.com/facebook/docusaurus/main/packages/docusaurus-theme-classic/src/theme/CodeBlock/Buttons/CopyButton/index.tsx, read 2026-12-05
- Expressive Code, frames plugin: https://raw.githubusercontent.com/expressive-code/expressive-code/main/packages/%40expressive-code/plugin-frames/src/index.ts, read 2026-12-05
- GitHub clipboard-copy-element: https://github.com/github/clipboard-copy-element, read 2026-12-05
- MDN, Clipboard.writeText(): https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText, read 2026-12-05
- W3C APG, Button pattern: https://www.w3.org/WAI/ARIA/apg/patterns/button/, read 2026-12-05
- W3C, Understanding 1.4.8 Visual Presentation: https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html, read 2026-12-05
- W3C, Understanding 1.4.10 Reflow: https://www.w3.org/WAI/WCAG22/Understanding/reflow.html, read 2026-12-05
- W3C, Understanding 4.1.3 Status Messages: https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html, read 2026-12-05

## Changed in v0.5.2

A long path in a table cell wraps at any character instead of staying on one
line. On one line it was cut at the column edge with no visible sign that the
table scrolls (WavingPanel evaluator run mxaw0ne2, a 70 character Compose
path); a wrapped path stays whole and readable, which WCAG 1.4.10 prefers to
scrolling wherever the content allows it.

## Changed in v0.5.3

`AppFrame`'s main area is positioned (`relative`). `Prose` announces copies in
a visually hidden live region, which is absolutely placed; with no positioned
ancestor it hung off the page at its place below a long text, so the whole
document grew to the text's height and scrolled with the rail, behind a second
scrollbar (WavingPanel acceptance of packet 0005, measured 3709px against a
900px window). The fix sits in the frame, so every such element in every
product is held, not only this one.

## Changed in v0.6.1

Code blocks wrap long lines (`pre-wrap`, breaking anywhere) instead of
scrolling sideways: in WavingPanel run mxb0lvo0 two personas read commands cut
at the right edge, because the scrollbar of a scrolling block only shows on
hover or touch. The copy button turns into a tick for two seconds and takes
the name "Copied", so sighted users see the copy as well as hear it.


## Changed in v0.7.1

Inline code in a table cell stays whole on one line (`white-space: nowrap`)
instead of breaking at any character. Breaking anywhere, from v0.5.2, split
words such as "status" and file paths in the middle, and a command or a path is
read and typed character by character (WavingPanel run mxnvrtu7). WavingPanel
carried this as a local override; it lives in the kit now, and the product can
drop its copy. The table scrolls sideways in its own region instead, which
WCAG 1.4.10 allows for tables. That scroll has no visible hint yet
(WavingPanel#60, open); a hint on `.prose table` is the next kit change it needs.
