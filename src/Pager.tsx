import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';
import { useLabels } from './labels';

interface PagerProps {
  /** How many entries come before this page: 0 on the first. */
  readonly offset: number;
  readonly pageSize: number;
  readonly total: number;
  /** Go to the page before, towards the newest entries. */
  readonly onNewer: () => void;
  /** Go to the page after, towards the oldest entries. */
  readonly onOlder: () => void;
}

/**
 * The bar under a paged list: which entries are shown, and one step either
 * way (spec 0007, WavingPanel v2 P1). Nothing when everything fits on one
 * page. Newest first is the order it is named for, the log it was made for;
 * the words come from `LabelsProvider`, so a product calls the steps what its
 * list needs. A step that leads nowhere is disabled, not hidden, so the other
 * one keeps its place.
 */
export function Pager({ offset, pageSize, total, onNewer, onOlder }: PagerProps) {
  const labels = useLabels();
  if (total <= pageSize) return null;
  const last = Math.min(offset + pageSize, total);
  return (
    <nav aria-label={labels.pagination} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <p aria-live="polite" className="text-[13.5px] text-muted">
        {labels.pagerRange(offset + 1, last, total)}
      </p>
      {/* `ml-auto`: when the bar wraps on a phone, the steps keep to the right. */}
      <div className="ml-auto flex items-center gap-2">
        <Button size="sm" onClick={onNewer} disabled={offset <= 0}>
          <ChevronLeft className="h-4 w-4" aria-hidden />
          {labels.newer}
        </Button>
        <Button size="sm" onClick={onOlder} disabled={last >= total}>
          {labels.older}
          <ChevronRight className="h-4 w-4" aria-hidden />
        </Button>
      </div>
    </nav>
  );
}
