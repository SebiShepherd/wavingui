import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { useDialogFocus, useModalPresence } from './modal';

/**
 * How long an exit may take before the overlay is removed anyway. The exit
 * normally ends the overlay itself, on its own `animationend`: a fixed timer of
 * the animation's length cut it short in WebKitGTK, which starts an animation
 * a frame or more late, so the overlay vanished while still two thirds opaque
 * (wavingui#4). This only catches an exit that never reports its end.
 */
const EXIT_FALLBACK_MS = 1000;

/**
 * How long an overlay stays mounted after its exit reports its end. WebKitGTK
 * runs opacity on its compositor and paints it up to about 150 ms behind the
 * page's own clock, so `animationend` arrives while the overlay is still drawn
 * at seven tenths, and removing it then reads as a cut (wavingui#4, measured
 * per frame in WebKitGTK and in a recording of the shipped shell). It is
 * invisible by the page's clock and takes no pointer meanwhile, so waiting one
 * more overlay duration costs nothing a person can see.
 */
const EXIT_SETTLE_MS = 200;

/**
 * Keep an overlay on screen until its exit has run.
 *
 * A dialog or toast that unmounts the moment it closes vanishes without the
 * motion it arrived with (wavingui#1). So the caller says whether the overlay
 * is wanted (`open`), and this says whether it is still drawn (`mounted`),
 * whether it is on its way out (`leaving`, which picks the exit classes), and
 * gives the handler the exiting element calls when its animation ends
 * (`onExited`). With reduced motion there is nothing to wait for and it
 * unmounts at once.
 */
export function usePresence(open: boolean): {
  readonly mounted: boolean;
  readonly leaving: boolean;
  readonly onExited: () => void;
} {
  const [mounted, setMounted] = useState(open);
  useEffect(() => {
    if (open) {
      setMounted(true);
      return;
    }
    const reduced = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(() => setMounted(false), reduced ? 0 : EXIT_FALLBACK_MS);
    return () => window.clearTimeout(timer);
  }, [open]);
  const [ended, setEnded] = useState(false);
  useEffect(() => {
    if (open || !ended) return;
    const timer = window.setTimeout(() => setMounted(false), EXIT_SETTLE_MS);
    return () => window.clearTimeout(timer);
  }, [open, ended]);
  useEffect(() => {
    if (open) setEnded(false);
  }, [open]);
  const onExited = useCallback(() => {
    if (!open) setEnded(true);
  }, [open]);
  return { mounted: mounted || open, leaving: mounted && !open, onExited };
}

interface DialogProps {
  /** Whether the dialog is wanted. Rendered with `false`, it plays its exit and then unmounts. */
  readonly open?: boolean;
  readonly title: string;
  /** Escape, the backdrop and every way out the caller offers end here. */
  readonly onClose: () => void;
  /** `alertdialog` for a question that interrupts, `dialog` for a task. */
  readonly role?: 'dialog' | 'alertdialog';
  /** What holds focus when it opens; the first focusable control otherwise. */
  readonly initialFocus?: RefObject<HTMLElement | null>;
  readonly width?: 'md' | 'lg';
  /** The buttons, right-aligned under the body. */
  readonly footer?: ReactNode;
  /** Something drawn before the title, such as a warning icon. */
  readonly leading?: ReactNode;
  readonly children?: ReactNode;
}

/**
 * The kit's modal: scrim, panel, title, body and footer, with focus held
 * inside, Escape and the backdrop closing it, the floating bar told to stand
 * back (`useModalPresence`), and a motion both ways. Products build their own
 * dialogs on this rather than copying its classes, so they open and close the
 * same way.
 */
export function Dialog({ open = true, ...props }: DialogProps) {
  const { mounted, leaving, onExited } = usePresence(open);
  if (!mounted) return null;
  return <Panel {...props} leaving={leaving} onExited={onExited} />;
}

function Panel({
  title,
  onClose,
  role = 'dialog',
  initialFocus,
  width = 'md',
  footer,
  leading,
  children,
  leaving,
  onExited,
}: Omit<DialogProps, 'open'> & { readonly leaving: boolean; readonly onExited: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  // Whether more of the body waits below its edge: then its end fades (Carbon, modal overflow content).
  const [more, setMore] = useState(false);
  const measure = useCallback(() => {
    const el = body.current;
    if (el) setMore(el.scrollTop + el.clientHeight < el.scrollHeight - 1);
  }, []);
  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    if (body.current) observer.observe(body.current);
    if (content.current) observer.observe(content.current);
    return () => observer.disconnect();
  }, [measure]);
  useModalPresence();
  useDialogFocus(panel, initialFocus);

  useEffect(() => {
    if (leaving) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose, leaving]);

  return (
    <div
      className={`fixed inset-0 z-50 grid place-items-center bg-scrim p-4 ${leaving ? 'scrim-out pointer-events-none' : 'scrim-in'}`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panel}
        onAnimationEnd={(event) => {
          if (leaving && event.target === event.currentTarget) onExited();
        }}
        role={role}
        aria-modal="true"
        aria-label={title}
        className={`${leaving ? 'pop-out' : 'pop-in'} flex max-h-[calc(100dvh-2rem)] w-full flex-col rounded-[18px] border border-border bg-overlay p-6 shadow-popover ${width === 'lg' ? 'max-w-lg' : 'max-w-md'}`}
      >
        {/* Title and footer stay; a body taller than the screen scrolls between them, so the way out is always in view. */}
        <div className="flex min-h-0 gap-3">
          {leading && <div className="shrink-0">{leading}</div>}
          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            <h2 className="shrink-0 text-[17px] font-semibold text-fg">{title}</h2>
            {/* The 4px inset keeps a focused field's 3px ring from being cut at the scroll edge. */}
            <div
              ref={body}
              onScroll={measure}
              className={`-mx-1 min-h-0 overflow-y-auto px-1 pb-1 ${more ? '[mask-image:linear-gradient(to_bottom,black_calc(100%_-_2rem),transparent)]' : ''}`}
            >
              {/* The body's distance from the title; a caller's own `mt-*` collapses into it. */}
              <div ref={content} className="mt-2.5">{children}</div>
            </div>
          </div>
        </div>
        {footer && <div className="mt-5 flex shrink-0 flex-wrap items-center justify-end gap-2.5">{footer}</div>}
      </div>
    </div>
  );
}
