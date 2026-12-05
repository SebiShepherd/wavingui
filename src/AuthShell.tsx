import type { ReactNode } from 'react';
import { BrandMark, type MarkPath } from './BrandMark';

/**
 * The frame every screen outside the app wears: the mark, the card, the line at
 * the foot. Sign-in, asking for a reset link, and choosing a new password are
 * three steps of one errand, and a person walking them should not feel handed
 * between three products.
 *
 * Lifted unchanged from Hikaru's `apps/web/src/app/auth/AuthShell.tsx`
 * (wavingui#10, spec 0003). Only what Hikaru hardcoded about itself became a
 * prop: the mark, the wordmark and the line at the foot.
 */
interface AuthShellProps {
  /** The product's mark, from `@wavingeye/brand/<product>/paths.json`. */
  readonly mark: MarkPath;
  /** The product's name as it is set beside the mark, e.g. "HIKARU". */
  readonly wordmark: string;
  /** The one line under the card. */
  readonly foot: ReactNode;
  readonly children: ReactNode;
}

export function AuthShell({ mark, wordmark, foot, children }: AuthShellProps) {
  return (
    <div className="grid min-h-screen place-items-center bg-bg px-4">
      <div className="pop-in w-full max-w-[400px]">
        <div className="mb-7 flex flex-col items-center gap-3">
          <BrandMark mark={mark} size="lg" />
          <span className="text-[22px] font-semibold tracking-[0.25em] text-fg">{wordmark}</span>
        </div>

        {children}

        <p className="mt-6 text-center text-xs text-subtle">{foot}</p>
      </div>
    </div>
  );
}

/** The card the forms sit in, so every step has one edge and one shadow. */
export const AUTH_CARD = 'space-y-4 rounded-[18px] border border-border bg-surface p-6 shadow-card';
