import type { ReactNode, Ref } from 'react';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import { softBreaks } from './Toast';

export type NoticeTone = 'info' | 'success' | 'warning' | 'danger';

const TONE: Record<NoticeTone, { readonly ground: string; readonly ink: string; readonly Icon: typeof Info }> = {
  info: { ground: 'bg-accent-wash', ink: 'text-accent', Icon: Info },
  success: { ground: 'bg-success-wash', ink: 'text-success', Icon: CheckCircle2 },
  warning: { ground: 'bg-warning-wash', ink: 'text-warning', Icon: AlertTriangle },
  danger: { ground: 'bg-danger-wash', ink: 'text-danger', Icon: XCircle },
};

interface NoticeProps {
  readonly tone?: NoticeTone;
  /**
   * For a message that appears while the page is open: `status` for a result,
   * `alert` for a failure. Leave it out for one that is there when the page
   * loads, which is read in its place.
   */
  readonly role?: 'status' | 'alert' | 'timer';
  /** Buttons that belong to the message: under it in a narrow box, beside it from 32rem. */
  readonly action?: ReactNode;
  /** A string breaks a long host name only before its domain, as in the toast. */
  readonly children: ReactNode;
  readonly ref?: Ref<HTMLDivElement>;
}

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
 * The icon stands on the first line, also in a box of several lines: that is
 * where reading starts, and Primer and Carbon do the same (spec 0009). With one
 * line that is the middle of the box. The toast centres its icon because it
 * has one line and buttons. Beside buttons the first line is on their middle:
 * it is 20px high and a small button 32px, so it begins 6px lower.
 *
 * The box decides and not the window: in a side column on a wide screen the
 * buttons left the words a letter's width (#80). They take half of the box at
 * most, and long labels stand under each other there.
 */
export function Notice({ tone = 'info', role, action, children, ref }: NoticeProps) {
  const { ground, ink, Icon } = TONE[tone];
  return (
    <div
      ref={ref}
      role={role}
      data-notice={tone}
      className={`@container my-4 w-full scroll-my-4 rounded-field px-3.5 py-2.5 text-sm text-fg first:mt-0 last:mb-0 ${ground}`}
    >
      <div className="flex flex-col gap-3 @lg:flex-row @lg:items-start @lg:justify-between">
        <div className={`flex min-w-0 items-start gap-2 ${action ? '@lg:pt-1.5' : ''}`}>
          <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${ink}`} aria-hidden />
          <div className="min-w-0 max-w-read break-words">{typeof children === 'string' ? softBreaks(children) : children}</div>
        </div>
        {action && <div className="flex shrink-0 flex-wrap gap-2 @lg:max-w-1/2 @lg:justify-end">{action}</div>}
      </div>
    </div>
  );
}
