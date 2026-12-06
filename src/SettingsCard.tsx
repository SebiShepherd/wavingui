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
          <h3 className="text-[15px] font-semibold text-fg">{title}</h3>
        </div>
      ) : (
        <h3 className="text-[15px] font-semibold text-fg">{title}</h3>
      )}
      {description && (
        <p className={`${icon ? 'mt-2' : 'mt-1'} text-[12.5px] text-subtle`}>{description}</p>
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
export function Row({ primary, secondary, badges, detail, action, children }: RowProps) {
  return (
    <li className="flex flex-wrap items-start gap-x-4 gap-y-1 px-4 py-3 text-[13px] @sm:items-center">
      {children ?? (
        <>
          <div className="min-w-0 flex-1">
            {secondary !== undefined || badges ? (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="font-medium text-fg">{primary}</span>
                {secondary !== undefined && <span className="text-muted">{secondary}</span>}
                {badges}
              </div>
            ) : (
              <span className="font-medium text-fg">{primary}</span>
            )}
            {detail && <p className="mt-0.5 text-[12.5px] text-subtle">{detail}</p>}
          </div>
          {/* Below a 384px list the action takes its own line under the labels, so it
              never squeezes them into a narrow column beside it (wavingui#27). */}
          {action && <div className="w-full @sm:w-auto">{action}</div>}
        </>
      )}
    </li>
  );
}
