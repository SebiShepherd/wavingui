import { type ReactNode } from 'react';
import { type ButtonSize, type ButtonVariant } from './Button';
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
export declare function UploadButton({ children, onFiles, multiple, accept, busy, variant, size, }: {
    readonly children: ReactNode;
    readonly onFiles: (files: File[]) => void;
    readonly multiple?: boolean;
    /** As on `<input type="file">`: `.html,.css` or `image/*`. A hint to the picker, not a check. */
    readonly accept?: string;
    /** While the upload it started runs: spinner, focus kept, no second click (`Button`). */
    readonly busy?: boolean;
    readonly variant?: ButtonVariant;
    readonly size?: ButtonSize;
}): import("react").JSX.Element;
/**
 * Makes an area, usually the file list, take dropped files. Only for a
 * pointer: the keyboard and speech path is the `UploadButton`, which must be
 * on the same screen. While files are dragged over it, the area shows `hint`
 * in an accent frame (Carbon: the drop zone's border "changes in color and
 * thickness"). Drags that carry no files, such as selected text, are ignored.
 */
export declare function FileDrop({ onFiles, hint, children, }: {
    readonly onFiles: (files: File[]) => void;
    /** What happens on a drop, e.g. "Drop to upload to img". */
    readonly hint: ReactNode;
    readonly children: ReactNode;
}): import("react").JSX.Element;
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
export declare function UploadList({ label, items }: {
    readonly label: string;
    readonly items: readonly UploadItem[];
}): import("react").JSX.Element;
