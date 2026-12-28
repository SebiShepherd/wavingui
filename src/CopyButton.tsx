import { Check, Copy, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { IconButton } from './Button';
import { useLabels } from './labels';

/**
 * One value to the clipboard (spec 0010): a button beside a value a person
 * carries into another program, or the whole field as the button on a phone.
 *
 * The result is seen and heard: the glyph turns into a tick for two seconds and
 * one polite live region says it, again for a second copy (WCAG 4.1.3). A
 * browser may refuse (no secure context, no permission); then a cross stands
 * there as long, and nobody believes to hold a value he does not.
 */

const SHOWN_MS = 2000;

type Result = 'copied' | 'failed';

/** What came of the last press, for as long as it shows, and the words for it. */
function useCopy(value: string, held?: Result) {
  const labels = useLabels();
  const [result, setResult] = useState<Result | null>(null);
  const [said, setSaid] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const word = { copied: labels.copied, failed: labels.notCopied };

  const copy = async () => {
    // Where there is no secure context there is no `clipboard`, which throws here like a refusal.
    const next: Result = await (async () => navigator.clipboard.writeText(value))().then(
      () => 'copied',
      () => 'failed',
    );
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setResult(null), SHOWN_MS);
    setResult(next);
    setSaid('');
    // Emptied first, so a second copy is announced again.
    requestAnimationFrame(() => setSaid(word[next]));
  };

  const shown = held ?? result;
  return {
    copy: () => void copy(),
    word: shown && word[shown],
    glyph:
      shown === 'copied' ? (
        <Check className="h-4 w-4 shrink-0 text-success" aria-hidden />
      ) : shown === 'failed' ? (
        <X className="h-4 w-4 shrink-0 text-danger" aria-hidden />
      ) : (
        <Copy className="h-4 w-4 shrink-0" aria-hidden />
      ),
    announcement: (
      <span role="status" aria-live="polite" className="sr-only">
        {said}
      </span>
    ),
  };
}

interface CopyProps {
  /** What goes to the clipboard, whole, also when the screen shows less of it. */
  readonly value: string;
  /** What the button does, with the thing it copies: "Copy the name". */
  readonly label: string;
  readonly className?: string;
  /** Holds a result still, for a gallery or a picture. */
  readonly result?: Result;
}

/**
 * An icon button that copies `value`. In a table it stands **before** the value,
 * at the same place in every row; behind values of different length the buttons
 * of a column jump (spec 0010).
 */
export function CopyButton({ value, label, className, result }: CopyProps) {
  const { copy, word, glyph, announcement } = useCopy(value, result);
  return (
    <>
      <IconButton label={word || label} className={className} onClick={copy}>
        {glyph}
      </IconButton>
      {announcement}
    </>
  );
}

/**
 * A named value as one button, as wide as its place: for a phone, where the whole
 * field is the target. Three lines at most; the press copies all of it.
 */
export function CopyField({ name, value, label, className = '', result }: CopyProps & { /** The word above the value: "Name". */ readonly name: string }) {
  const { copy, word, glyph, announcement } = useCopy(value, result);
  const id = useId();
  return (
    <>
      {/* The name says what a press does; the value is its description, so it is read too. */}
      <button
        type="button"
        aria-label={word || label}
        aria-describedby={id}
        onClick={copy}
        className={`flex min-h-11 w-full items-center gap-3 rounded-field bg-surface-raised px-3 py-2 text-left text-muted transition-press hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${className}`}
      >
        <span className="min-w-0 flex-1">
          <span className="block text-sm text-muted">{name}</span>
          <span id={id} className="line-clamp-3 font-mono text-sm text-fg [overflow-wrap:anywhere]">
            {value}
          </span>
        </span>
        {glyph}
      </button>
      {announcement}
    </>
  );
}
