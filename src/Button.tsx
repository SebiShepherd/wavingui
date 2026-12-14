import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { useLink } from './link';
import { opticalText } from './opticalText';
import { Tooltip, type TooltipSide } from './Tooltip';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'danger-solid' | 'warning' | 'ghost';
export type ButtonSize = 'sm' | 'md';

/**
 * Disabled is a state of its own, not a paler variant: every framed variant
 * takes the same grey fill (`border`, which is also the secondary frame, so
 * the frame disappears into it) and `subtle` ink, as Carbon gives its filled
 * buttons one `$button-disabled` fill and one disabled ink whatever the
 * variant (carbondesignsystem.com/components/button/style, read 2026-12-14).
 * It used to drop the fill and draw the secondary frame instead, so a
 * disabled primary read as an enabled secondary (WavingPanel#57). Dimming is
 * still not the answer: at 45% a primary reads as the primary (hikaru#379). The
 * ink is `subtle` on `border`, 3.97:1 light and 3.94:1 dark; WCAG 1.4.3 sets
 * no contrast requirement for an inactive control (Understanding 1.4.3, read
 * 2026-12-14), so the readable label is a choice, not a floor. The
 * weight stays the variant's, so a button does not change width when it is
 * enabled. Ghost stays bare: a fill would give it the frame it exists to
 * avoid.
 */
const DISABLED_FILL = 'disabled:bg-border';

/**
 * The four things a button can be, and nothing else.
 *
 * `primary` is the one thing the screen wants next, `secondary` is everything
 * else that acts, `danger` is the one that destroys, `warning` is the action
 * that stays inside the house (an internal note, which must never be one
 * muscle-memory click away from a reply to the customer in the same colour),
 * and `ghost` is a verb that lives inside another surface - a menu row, a bar -
 * and must not draw a second frame inside it.
 *
 * A sixth is a new meaning, and a new meaning is a decision that belongs in the
 * surface file rather than in a `className`. Overriding a variant's colour from
 * a caller is worse than either: the override and the variant set the same
 * property, so which one applies depends on the order Tailwind emitted them
 * rather than on the order the caller wrote them.
 *
 * Destructive is a wash, not a fill: a solid red button competes with the
 * primary action for the eye at rest, and it is almost never what the screen
 * wants next. It is unmistakable the moment it is read, which is when it
 * matters.
 *
 * `danger-solid` is the one exception, and it has one home: the confirm action
 * of a `ConfirmDialog`. There the destruction is exactly what the surface wants
 * next, the dialog exists only to ask for it, and a wash made it the palest
 * thing in the frame (wavingui#16). It never stands on a screen at rest. Its
 * ink is `surface`, which the theme gate holds against `danger` in both themes.
 */
const VARIANT: Record<ButtonVariant, string> = {
  primary: `bg-accent text-accent-on font-semibold hover:bg-accent-strong ${DISABLED_FILL}`,
  secondary: `border border-border bg-bg text-muted font-medium hover:text-fg hover:bg-surface ${DISABLED_FILL}`,
  danger: `bg-danger-wash text-danger font-semibold hover:brightness-95 ${DISABLED_FILL}`,
  'danger-solid': `bg-danger text-surface font-semibold hover:brightness-95 ${DISABLED_FILL}`,
  warning: `bg-warning-wash text-warning font-semibold hover:brightness-95 ${DISABLED_FILL}`,
  ghost: 'text-muted font-medium hover:bg-surface-raised hover:text-fg',
};

/**
 * Two heights. 38 is the button on a page, 32 the one inside a bar or a card
 * header where a full-height button would set the row's height for it.
 */
const SIZE: Record<ButtonSize, string> = {
  sm: 'h-8 px-3.5 text-[13px]',
  md: 'h-[38px] px-4 text-[13.5px]',
};

const BASE =
  'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-pill transition-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:pointer-events-none disabled:text-subtle disabled:shadow-none';

/** The class list for one button, for a caller that cannot render a `<button>`. */
export function buttonClass(
  variant: ButtonVariant = 'secondary',
  size: ButtonSize = 'md',
  className?: string,
): string {
  return `${BASE} ${SIZE[size]} ${VARIANT[variant]} ${className ?? ''}`;
}

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly className?: string;
  readonly children?: ReactNode;
  /** React 19 passes `ref` as an ordinary prop, so no `forwardRef` is needed. */
  readonly ref?: Ref<HTMLButtonElement>;
}

export function Button({
  variant = 'secondary',
  size = 'md',
  className,
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button type={type} className={buttonClass(variant, size, className)} {...rest}>
      {opticalText(children)}
    </button>
  );
}

interface ButtonLinkProps {
  readonly href: string;
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly className?: string;
  readonly children: ReactNode;
  readonly 'aria-label'?: string;
}

/**
 * The same shape for a target that is a route rather than an action. It renders
 * the product's link component (`LinkProvider`), so routing stays the product's.
 */
export function ButtonLink({
  href,
  variant = 'secondary',
  size = 'md',
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  const Link = useLink();
  return (
    <Link href={href} className={buttonClass(variant, size, className)} {...rest}>
      {opticalText(children)}
    </Link>
  );
}

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
  /** Required: a button with no word in it has no name without one. */
  readonly label: string;
  readonly active?: boolean;
  readonly className?: string;
  /** Which side the tooltip prefers. It flips when that side has no room. */
  readonly tooltipSide?: TooltipSide;
  readonly children: ReactNode;
  /** React 19 passes `ref` as an ordinary prop, so no `forwardRef` is needed. */
  readonly ref?: Ref<HTMLButtonElement>;
}

/**
 * A round target holding one glyph: the chrome controls (bell, theme, close,
 * back). Square-with-rounded-corners was the old shape and it read as a small
 * card, which is what a card is for.
 *
 * The name is on the button for the accessibility tree and in a tooltip for
 * everyone else. It used to be the native `title`, which waits about a second,
 * never fires on keyboard focus and cannot be seen in a screenshot - which is
 * how a whole rail of these came to be filed as unlabelled (#352).
 */
export function IconButton({
  label,
  active = false,
  className,
  tooltipSide = 'bottom',
  type = 'button',
  children,
  ...rest
}: IconButtonProps) {
  return (
    <Tooltip label={label} side={tooltipSide}>
      <button
        type={type}
        aria-label={label}
        className={`grid h-9 w-9 shrink-0 place-items-center rounded-pill transition-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:pointer-events-none disabled:opacity-45 ${
          active ? 'bg-accent-wash text-accent' : 'text-muted hover:bg-surface-raised hover:text-fg'
        } ${className ?? ''}`}
        {...rest}
      >
        {opticalText(children)}
      </button>
    </Tooltip>
  );
}
