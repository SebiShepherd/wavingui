import type { ReactNode } from 'react';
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
export declare function SettingsCard({ icon, title, description, children }: SettingsCardProps): import("react").JSX.Element;
/** The framed list inside a settings card. `label` is its accessible name. */
export declare function RowList({ label, children }: {
    readonly label: string;
    readonly children: ReactNode;
}): import("react").JSX.Element;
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
export declare function Row({ primary, secondary, badges, detail, action, children }: RowProps): import("react").JSX.Element;
export {};
