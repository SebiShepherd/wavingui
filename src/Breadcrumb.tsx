import { ChevronRight } from 'lucide-react';
import { useLink } from './link';
import { softBreaks } from './Toast';

/**
 * Where a page sits in a hierarchy, such as a folder in a file tree: a link
 * to each level above it, then the current level as text.
 *
 * WAI-ARIA APG, Breadcrumb: a list of links "in hierarchical order", inside a
 * labelled navigation landmark, the current page marked `aria-current`. The
 * current level is not a link (NN/g: "You should never have a link that does
 * nothing"). The separator is a chevron, hidden from assistive technology.
 *
 * In a narrow container (below 32rem) the levels between the first and the
 * parent fold into an ellipsis, as GOV.UK's breadcrumbs show only the first
 * and the last items on a phone and NN/g advises shortening the trail there.
 * The parent stays, because it is the step back up. A name too long for the
 * line breaks only at a sensible place (`softBreaks`), never mid word.
 */
export interface Crumb {
  readonly label: string;
  readonly href: string;
}

export function Breadcrumb({ label, items }: { readonly label: string; readonly items: readonly Crumb[] }) {
  const Link = useLink();
  const last = items.length - 1;
  const folds = items.length > 3;
  const separator = <ChevronRight aria-hidden className="h-3.5 w-3.5 shrink-0 text-subtle" />;
  return (
    <nav aria-label={label} className="@container min-w-0">
      <ol className="flex flex-wrap items-center gap-x-1 gap-y-0.5 text-[13px]">
        {items.map((item, i) => (
          <li
            key={i}
            className={`min-w-0 items-center gap-1 ${folds && i > 0 && i < last - 1 ? 'hidden @lg:flex' : 'flex'}`}
          >
            {i > 0 && separator}
            {i === last ? (
              <span aria-current="page" className="min-w-0 font-medium break-words text-fg">
                {softBreaks(item.label)}
              </span>
            ) : (
              <Link
                href={item.href}
                className="inline-flex min-h-6 min-w-0 items-center rounded break-words text-muted hover:text-fg hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span className="min-w-0">{softBreaks(item.label)}</span>
              </Link>
            )}
            {folds && i === 0 && (
              <span aria-hidden className="flex items-center gap-1 @lg:hidden">
                {separator}
                <span className="text-subtle">…</span>
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
