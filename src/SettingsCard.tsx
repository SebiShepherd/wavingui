import type { ReactNode } from 'react';
import { Card } from './Card';

/**
 * The parts of a settings card that lists things the account holds: the card
 * with its icon, title and description, the framed list, and one row of it.
 *
 * Lifted from Hikaru's `apps/web/src/app/settings/platform/SecuritySection.tsx`
 * (wavingui#11, spec 0003), where the sessions and the passkeys are both drawn
 * this way. Presentational only: the product brings the data and the actions.
 */
interface SettingsCardProps {
  /** A 16px glyph beside the title, e.g. `<Laptop className="h-4 w-4 text-accent" aria-hidden />`. */
  readonly icon?: ReactNode;
  readonly title: string;
  readonly description?: ReactNode;
  readonly children?: ReactNode;
}

export function SettingsCard({ icon, title, description, children }: SettingsCardProps) {
  // Hikaru's password card has no icon and sets its description closer; the
  // two shapes are kept as Hikaru draws them.
  return (
    <Card padding="sm" className="p-5">
      {icon ? (
        <div className="flex items-center gap-2">
          {icon}
          <h3 className="text-base font-semibold text-fg">{title}</h3>
        </div>
      ) : (
        <h3 className="text-base font-semibold text-fg">{title}</h3>
      )}
      {description && (
        <p className={`${icon ? 'mt-2' : 'mt-1'} max-w-read text-pretty text-sm text-subtle`}>{description}</p>
      )}
      {children}
    </Card>
  );
}

/** The framed list inside a settings card. `label` is its accessible name. */
export function RowList({ label, children }: { readonly label: string; readonly children: ReactNode }) {
  return (
    <ul aria-label={label} className="@container mt-4 divide-y divide-border rounded-card border border-border">
      {children}
    </ul>
  );
}

interface RowProps {
  /** What the row is: a device, a passkey's name. */
  readonly primary: ReactNode;
  /** Beside it, quieter: the browser. */
  readonly secondary?: ReactNode;
  /** After the labels, e.g. `<Badge tone="accent">This device</Badge>`. */
  readonly badges?: ReactNode;
  /** The second line: address and last activity, reach and date added. */
  readonly detail?: ReactNode;
  /** The row's own controls. Leave it out where the row offers none, as on the own session. */
  readonly action?: ReactNode;
  /**
   * Before the labels, which then indent past it on every line: a
   * `KindTile` (WavingPanel v2, K1).
   */
  readonly leading?: ReactNode;
  /**
   * At the end of the first line at every width, a status `Badge`. Unlike
   * `action` it does not take a line of its own in a narrow list; it moves to
   * the next line, still at the right, only when the longest word of the
   * labels leaves no room beside it, because a hostname is neither cut nor
   * broken mid-word (WavingPanel v2, R1).
   */
  readonly trailing?: ReactNode;
  /**
   * Where the action sits when a narrow list gives it its own line. `start`
   * (the default) as in Hikaru; `end` puts row actions at the right edge, where
   * they stand in a wide list too (WavingPanel v2, R1).
   */
  readonly actionAlign?: 'start' | 'end';
  /** Replaces the labels and the action, for a row being edited in place. */
  readonly children?: ReactNode;
}

/**
 * On a phone the labels wrap as whole words onto further lines instead of one
 * label folding into a column beside the others, and the action holds the top
 * of the row rather than floating in the middle of a taller one (wavingui#17).
 * From a list 384px wide (`@sm`, a container query on `RowList`) the row is
 * Hikaru's: one line, everything centred. The list's width decides rather than
 * the window's, because a narrow column on a wide screen is the same case.
 */
export function Row({ primary, secondary, badges, detail, action, leading, trailing, actionAlign = 'start', children }: RowProps) {
  return (
    // A leading tile is 32px on a line of 20px, so on the stacked row it would stand 6px from the
    // line above, where the last control keeps 12px to the one below: the row begins 6px lower.
    <li className={`flex flex-wrap items-start gap-x-4 gap-y-1 px-4 py-3 text-sm @sm:items-center ${leading ? 'pt-[18px] @sm:pt-3' : ''}`}>
      {children ?? (
        <>
          {/* Leading and trailing are centred on the first line of the labels
              (`h-5`, the line's height), whatever their own height. */}
          {leading && <div className="flex h-5 shrink-0 items-center">{leading}</div>}
          {/* With a trailing status the labels may not shrink below their longest
              word: a hostname that does not fit beside the status pushes it to the
              next line, at the right, instead of running under it. */}
          <div className={`flex-1 ${trailing ? '' : 'min-w-0'}`}>
            {secondary !== undefined || badges ? (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="font-medium text-fg">{primary}</span>
                {secondary !== undefined && <span className="text-muted">{secondary}</span>}
                {badges}
              </div>
            ) : (
              <span className="font-medium text-fg">{primary}</span>
            )}
            {detail && <p className="mt-0.5 text-sm text-subtle">{detail}</p>}
          </div>
          {/* Below a 384px list the action takes its own line under the labels, so it
              never squeezes them into a narrow column beside it (wavingui#27). */}
          {trailing && <div className="ml-auto flex h-5 shrink-0 items-center">{trailing}</div>}
          {action && (
            <div className={`w-full @sm:w-auto ${actionAlign === 'end' ? 'flex justify-end' : ''}`}>{action}</div>
          )}
        </>
      )}
    </li>
  );
}
