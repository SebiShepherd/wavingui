import { type ReactNode } from 'react';
import { type PersonLike } from './Person';
export interface AccountMenuItem {
    readonly label: string;
    /** A 16px glyph, e.g. `<UserCog className="h-4 w-4 shrink-0" aria-hidden />`. */
    readonly icon: ReactNode;
    /** Called after the menu has closed. */
    readonly onSelect: () => void;
    /**
     * Set on every item of a choice between peers, true on the current one: the
     * organisation switch. The item then carries a tick and `aria-checked`, and
     * the trigger shows the switcher's up and down chevrons.
     */
    readonly checked?: boolean;
}
export interface AccountMenuGroup {
    /** Small capitals above the group, e.g. "Organizations". */
    readonly label?: string;
    readonly items: readonly AccountMenuItem[];
}
interface AccountMenuProps {
    /** Who is signed in. The address is the line at the top of the collapsed menu and the trigger's name. */
    readonly person: PersonLike;
    /**
     * The second line of the expanded trigger: in a multi-tenant product the
     * active organisation, because the question is always "which one am I in".
     */
    readonly context?: string;
    /** The groups above sign-out, divided by a rule. Leave out a group with nothing to choose. */
    readonly groups: readonly AccountMenuGroup[];
    readonly onSignOut: () => void;
    /**
     * Stands in the circle instead of the initials, e.g. a person glyph in a
     * product with one operator, where a letter names nobody (WavingPanel#24).
     */
    readonly glyph?: ReactNode;
    /** The rail is icon-only; the trigger is then the face alone and the menu opens over the content beside it. */
    readonly collapsed?: boolean;
    /** Gallery only: render the menu open so its states can be reviewed. */
    readonly defaultOpen?: boolean;
}
/**
 * Identity and what acts on it, at the foot of the navigation rail.
 *
 * Lifted from Hikaru's `apps/web/src/app/shell/AccountMenu.tsx` (wavingui#9,
 * spec 0004). Placement follows the primary navigation: where a persistent left
 * rail owns navigation, that rail owns identity too, which is what Linear,
 * Notion, Vercel and Supabase do, and what GitLab moved to. A gear in the top
 * bar belongs to suites whose primary navigation is the top bar itself, and it
 * leaves the account split across two corners.
 *
 * Sign-out stays behind the menu rather than in the chrome as a bare icon,
 * because one stray click on an unlabelled door icon ends the session.
 *
 * Presentational: the product brings the person, the items and what each one
 * does. Hikaru's organisation switch is a group whose items carry `checked`.
 */
export declare function AccountMenu({ person, glyph, context, groups, onSignOut, collapsed, defaultOpen, }: AccountMenuProps): import("react").JSX.Element;
export {};
