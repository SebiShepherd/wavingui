import { CircleAlert, CircleCheck, LoaderCircle, Upload } from 'lucide-react';
import { useRef, useState, type DragEvent, type ReactNode } from 'react';
import { Button, type ButtonSize, type ButtonVariant } from './Button';
import { useLabels } from './labels';
import { softBreaks } from './Toast';

/**
 * Choosing files to upload, dropping them, and following each one.
 *
 * Lifted from Hikaru, where a picture and an attachment are chosen the same
 * way (`ProfileSection.tsx`, `ConversationPane.tsx`): a button opens a hidden
 * file input, the input is cleared after each choice so the same file can be
 * chosen twice, and a failure is a line in red with `role="alert"`. The kit
 * adds the drop target and the per file progress Hikaru had no need for.
 * The product does the sending and the checks; the browser is a convenience,
 * never the control.
 */
export function UploadButton({
  children,
  onFiles,
  multiple = false,
  accept,
  busy = false,
  variant = 'secondary',
  size = 'md',
}: {
  readonly children: ReactNode;
  readonly onFiles: (files: File[]) => void;
  readonly multiple?: boolean;
  /** As on `<input type="file">`: `.html,.css` or `image/*`. A hint to the picker, not a check. */
  readonly accept?: string;
  /** While the upload it started runs: spinner, focus kept, no second click (`Button`). */
  readonly busy?: boolean;
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={input}
        type="file"
        multiple={multiple}
        accept={accept}
        hidden
        tabIndex={-1}
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          // Cleared, so choosing the same file again still fires a change.
          event.target.value = '';
          if (files.length) onFiles(files);
        }}
      />
      <Button variant={variant} size={size} busy={busy} onClick={() => input.current?.click()}>
        <Upload className="h-4 w-4" aria-hidden />
        {children}
      </Button>
    </>
  );
}

const carriesFiles = (event: DragEvent) => event.dataTransfer.types.includes('Files');

/**
 * Makes an area, usually the file list, take dropped files. Only for a
 * pointer: the keyboard and speech path is the `UploadButton`, which must be
 * on the same screen. While files are dragged over it, the area shows `hint`
 * in an accent frame (Carbon: the drop zone's border "changes in color and
 * thickness"). Drags that carry no files, such as selected text, are ignored.
 */
export function FileDrop({
  onFiles,
  hint,
  children,
}: {
  readonly onFiles: (files: File[]) => void;
  /** What happens on a drop, e.g. "Drop to upload to img". */
  readonly hint: ReactNode;
  readonly children: ReactNode;
}) {
  const [over, setOver] = useState(false);
  // Enter and leave fire for every child crossed; the frame goes when the count is back at 0.
  const depth = useRef(0);
  return (
    <div
      className="relative"
      onDragEnter={(event) => {
        if (!carriesFiles(event)) return;
        event.preventDefault();
        depth.current += 1;
        setOver(true);
      }}
      onDragOver={(event) => {
        if (carriesFiles(event)) event.preventDefault();
      }}
      onDragLeave={(event) => {
        if (!carriesFiles(event)) return;
        depth.current = Math.max(0, depth.current - 1);
        if (depth.current === 0) setOver(false);
      }}
      onDrop={(event) => {
        if (!carriesFiles(event)) return;
        event.preventDefault();
        depth.current = 0;
        setOver(false);
        const files = Array.from(event.dataTransfer.files);
        if (files.length) onFiles(files);
      }}
    >
      {children}
      {over && (
        <div
          aria-hidden
          data-drop-hint
          className="pointer-events-none absolute inset-0 grid place-items-center rounded-card border-2 border-dashed border-accent bg-accent-wash p-4 text-center text-sm font-medium text-accent"
        >
          {hint}
        </div>
      )}
    </div>
  );
}

export interface UploadItem {
  readonly key: string;
  readonly name: string;
  readonly state: 'uploading' | 'done' | 'error';
  /** 0 to 1 while uploading. Without it the upload shows only the spinner. */
  readonly progress?: number;
  /** For `error`: what went wrong and what to do, in the product's words. */
  readonly error?: ReactNode;
  /** One control at the end, e.g. an `IconButton` to retry or to remove the line. */
  readonly action?: ReactNode;
}

/**
 * One line per file being uploaded: spinner and progress bar while it runs,
 * a tick when it arrived, the reason in red when it failed. Carbon names the
 * same states for its file uploader (loading, uploaded, error). The bar is a
 * native `<progress>` named after the file; an error line is `role="alert"`.
 * The product announces the whole batch's result itself, as it does for any
 * running action.
 */
export function UploadList({ label, items }: { readonly label: string; readonly items: readonly UploadItem[] }) {
  const labels = useLabels();
  return (
    <ul aria-label={label} className="divide-y divide-border rounded-card border border-border">
      {items.map((item) => (
        <li
          key={item.key}
          className="grid grid-cols-[1rem_minmax(0,1fr)_auto] items-start gap-x-3 px-4 py-3 text-sm"
        >
          <span className="flex h-5 items-center">
            {item.state === 'uploading' ? (
              <LoaderCircle className="spin h-4 w-4 text-muted" aria-hidden />
            ) : item.state === 'done' ? (
              <CircleCheck className="h-4 w-4 text-success" aria-hidden />
            ) : (
              <CircleAlert className="h-4 w-4 text-danger" aria-hidden />
            )}
          </span>
          <div className="min-w-0">
            <p className="font-medium break-words text-fg">
              {softBreaks(item.name)}
              {item.state === 'done' && <span className="sr-only">, {labels.uploaded}</span>}
            </p>
            {item.state === 'uploading' && (
              <progress
                aria-label={item.name}
                value={item.progress}
                max={1}
                className={
                  item.progress === undefined
                    ? 'sr-only'
                    : 'mt-1.5 block h-1.5 w-full appearance-none overflow-hidden rounded-pill bg-border [&::-moz-progress-bar]:bg-accent [&::-webkit-progress-bar]:bg-border [&::-webkit-progress-value]:bg-accent'
                }
              />
            )}
            {item.state === 'error' && item.error && (
              <p role="alert" className="mt-0.5 max-w-read text-danger">
                {item.error}
              </p>
            )}
          </div>
          {item.action ? <span className="-my-2 flex items-center">{item.action}</span> : <span />}
        </li>
      ))}
    </ul>
  );
}
