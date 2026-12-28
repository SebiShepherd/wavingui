import { createContext, Fragment, type ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Undo2, X } from 'lucide-react';
import { useLabels } from './labels';
import { usePresence } from './Dialog';

/**
 * How long a toast stays when nothing in it would be lost by its going: six
 * seconds, counted down on screen and held while the pointer rests on it
 * (spec 0001, "Changed in v0.7.4").
 */
export const LIFETIME_MS = 6_000;

export interface ToastRequest {
  /** What happened, in the past tense: "3 tickets moved to trash". */
  readonly message: string;
  /** Offered as Undo. Reversible actions have one; the rest do not. */
  readonly undo?: (() => void) | undefined;
  /**
   * The one thing to do next, where taking it back is not the thing.
   *
   * A merge is final, so it has no undo; what the agent wants at that moment is
   * the ticket the messages moved into. Undo wins if both are given: a toast
   * with two buttons is a decision where a confirmation should have been.
   */
  readonly action?: { readonly label: string; readonly run: () => void } | undefined;
  /**
   * An error stays until it is closed, announced as an alert: "Never set error
   * flags to auto dismiss" (Atlassian).
   */
  readonly tone?: 'error' | undefined;
  /**
   * Whether the undo or action can also be reached on the page itself. A toast
   * whose only way back disappears after six seconds is a time limit in the
   * sense of WCAG 2.2.1, so a toast with an undo or an action stays until it is
   * closed unless the caller says the same thing is on the page (Material 3,
   * Carbon and Fluent keep action toasts open).
   */
  readonly actionElsewhere?: boolean | undefined;
}

/** Whether this toast leaves on its own: not an error, not a sole way back. */
export function leavesOnItsOwn(request: ToastRequest): boolean {
  if (request.tone === 'error') return false;
  if ((request.undo || request.action) && !request.actionElsewhere) return false;
  return true;
}

interface ToastState extends ToastRequest {
  readonly id: number;
}

interface ToastHandle {
  readonly show: (request: ToastRequest) => void;
}

const ToastContext = createContext<ToastHandle | null>(null);

/** A host name, after its closing punctuation is set aside: labels, a dot, letters. */
const HOST = /^(?:[a-z\d-]+\.)+[a-z]{2,}$/i;
/** From this length a token that is not a host may break after `.`, `-` or `/`. */
const LONG = 20;

/**
 * A message with break opportunities only where a reader would accept one
 * (spec 0001, "Changed in v0.8.2"; the sponsor's decision of 2026-12-20). A
 * host name breaks only after a dot before its domain, the last two labels,
 * which stay together with the punctuation that follows them: the rule the
 * sponsor approved for long addresses in WavingPanel (spec v2 section 5,
 * "Lange Adressen"). Another long token may break after `.`, `-` or `/`
 * inside it. A short token gets nothing: a break opportunity inside "3.5"
 * would be taken before the space ahead of it. What has no such place is
 * left to `overflow-wrap: break-word` on the message, the last resort.
 */
export function softBreaks(text: string): ReactNode {
  return text.split(/(\s+)/).map((token, i) => {
    const [, core = '', tail = ''] = /^(.*?)([.,;:!?)]*)$/.exec(token) ?? [];
    if (HOST.test(core)) {
      // ponytail: last two labels count as the domain, as in WavingPanel; co.uk would need a list
      const labels = core.split('.');
      return (
        <Fragment key={i}>
          {labels.slice(0, -2).map((label, j) => (
            <Fragment key={j}>
              {label}.<wbr />
            </Fragment>
          ))}
          {/* Atomic, so it moves to the next line whole; wraps inside only if wider than the line. */}
          <span className="inline-block max-w-full">{labels.slice(-2).join('.') + tail}</span>
        </Fragment>
      );
    }
    if (token.length < LONG) return token;
    return (
      <Fragment key={i}>
        {token.split(/(?<=[./-])(?=.)/).map((part, j) => (
          <Fragment key={j}>
            {j > 0 && <wbr />}
            {part}
          </Fragment>
        ))}
      </Fragment>
    );
  });
}

/**
 * Which message goes where: `docs/rules/messages.md`.
 *
 * The toast itself, without the machinery that schedules it. Exported so the
 * gallery can render both of its states side by side: a component whose only
 * appearance is behind a click is a component nobody reviews.
 */
export function Toast({
  message,
  undo,
  action,
  tone,
  countdown = false,
  paused = false,
  onDismiss,
  leaving = false,
  onExited,
}: {
  readonly message: string;
  readonly undo?: (() => void) | undefined;
  readonly action?: { readonly label: string; readonly run: () => void } | undefined;
  readonly tone?: 'error' | undefined;
  /** Draw the time left; only for a toast that leaves on its own. */
  readonly countdown?: boolean;
  /** Hold the countdown, while the pointer rests on the toast. */
  readonly paused?: boolean;
  readonly onDismiss: () => void;
  /** Playing its exit; set by the provider between dismissal and unmount. */
  readonly leaving?: boolean;
  /** Called when the exit animation has ended. */
  readonly onExited?: () => void;
}) {
  const L = useLabels();
  const offered = undo ? null : action;
  const error = tone === 'error';
  // The page's own surface, as in v0.7.3: dark on dark, light on light, the
  // sponsor's decision of 2026-12-20 for readability (spec 0001, "Changed in
  // v0.9.1"). An error adds a danger edge rather than a red fill, which loses
  // contrast in dark.
  return (
    <div
      role={error ? 'alert' : 'status'}
      aria-live={error ? 'assertive' : 'polite'}
      onAnimationEnd={(event) => {
        if (leaving && event.target === event.currentTarget) onExited?.();
      }}
      className={`${leaving ? 'pop-out' : 'pop-in'} pointer-events-auto min-w-[280px] overflow-hidden rounded-card border border-border bg-overlay px-3.5 py-2.5 text-fg shadow-bar ${error ? 'border-l-4 border-l-danger' : ''}`}
    >
      <div className="flex items-center gap-3">
        {/* Never under the button beside it (spec 0001, "Changed in v0.8.2"). */}
        <span className="min-w-0 break-words text-sm text-fg">{softBreaks(message)}</span>
        {undo && (
          <button
            type="button"
            onClick={undo}
            className="ml-auto inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-pill px-2 py-1 text-sm font-semibold text-accent transition-press hover:bg-accent-wash"
          >
            <Undo2 className="h-4 w-4" aria-hidden />
            {L.undo}
          </button>
        )}
        {offered && (
          <button
            type="button"
            onClick={offered.run}
            className="ml-auto inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-pill px-2 py-1 text-sm font-semibold text-accent transition-press hover:bg-accent-wash"
          >
            {offered.label}
          </button>
        )}
        <button
          type="button"
          aria-label={L.dismiss}
          onClick={onDismiss}
          className={`rounded-pill p-1 text-subtle transition-press hover:text-fg ${undo || offered ? '' : 'ml-auto'}`}
        >
          <X className="h-3.5 w-3.5" aria-hidden />
        </button>
      </div>
      {/* The time left, as a line that runs out and holds under the pointer.
          A toast that stays until closed has none. */}
      {countdown && (
        <span
          aria-hidden
          data-testid="toast-countdown"
          className="drain mt-2 block h-[3px] rounded-full bg-current opacity-60"
          style={{ animationDuration: `${LIFETIME_MS}ms`, animationPlayState: paused ? 'paused' : 'running' }}
        />
      )}
    </div>
  );
}

/**
 * Feedback for actions that used to ask permission first.
 *
 * NN/g's third rule for bulk actions is clear feedback with a way to undo, and
 * Gmail is the reference implementation: do the thing, say what was done, and
 * offer to take it back. A confirmation dialog on a reversible action buys
 * nothing, because people confirm dialogs without reading them; it only costs a
 * click on every single use. Irreversible actions still get a real dialog.
 *
 * One toast at a time on purpose. A stack of them is a second list to read at
 * the moment somebody is trying to read the first one.
 */
export function ToastProvider({ children }: { readonly children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null);
  // The toast just dismissed, drawn while its exit runs.
  const last = useRef<ToastState | null>(null);
  if (toast) last.current = toast;
  const { mounted, leaving, onExited } = usePresence(toast !== null);
  const current = toast ?? last.current;

  const [paused, setPaused] = useState(false);
  // Time still owed to the current toast, and when its clock last started.
  const remaining = useRef(LIFETIME_MS);
  const startedAt = useRef(0);

  const show = useCallback((request: ToastRequest) => {
    remaining.current = LIFETIME_MS;
    setPaused(false);
    setToast({ ...request, id: Date.now() });
  }, []);

  // Counting down, unless held under the pointer or meant to stay.
  useEffect(() => {
    if (!toast || paused || !leavesOnItsOwn(toast)) return;
    startedAt.current = Date.now();
    const timer = setTimeout(() => setToast(null), remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current -= Date.now() - startedAt.current;
    };
  }, [toast, paused]);

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      {mounted && current && (
        // At the bottom centre, everywhere (spec 0001, "Changed in v0.7.4"):
        // the sponsor's decision of 2026-12-18 for every app, after v0.7.3's
        // top centre, because the top of the screen is where the work happens,
        // in this layout and in the ones to come. Over the content area right
        // of the 56px rail from `sm`, at the full width less the page padding
        // on a phone, and 80px up at every width so a floating bar, bottom
        // centred too, stays clear: a toast once covered the very bulk bar
        // that raised it. On a phone beside an `AppFrame` rail it starts past
        // the rail as well (spec 0001, "Changed in v0.8.1"): at 390 the full
        // width toast lay over the rail's colour scheme and sign out icons.
        <div className="pointer-events-none fixed inset-x-0 bottom-20 z-50 px-4 sm:left-14 sm:flex sm:justify-center sm:px-6 [:root:has([data-app-rail])_&]:left-14">
          <div className="pointer-events-auto" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <Toast
            message={current.message}
            undo={
              current.undo
                ? () => {
                    current.undo?.();
                    setToast(null);
                  }
                : undefined
            }
            action={
              current.action
                ? {
                    label: current.action.label,
                    run: () => {
                      current.action?.run();
                      setToast(null);
                    },
                  }
                : undefined
            }
            tone={current.tone}
            countdown={leavesOnItsOwn(current)}
            paused={paused}
            onDismiss={() => setToast(null)}
            leaving={leaving}
            onExited={onExited}
          />
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}

/**
 * Say what just happened. Outside a provider this is a no-op rather than an
 * error: a missing toast must never be the reason a mutation appears to fail.
 */
export function useToast(): ToastHandle {
  return useContext(ToastContext) ?? { show: () => undefined };
}
