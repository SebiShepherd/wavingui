import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { CircleAlert, CircleCheck, LoaderCircle, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from './Button';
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
export function UploadButton({ children, onFiles, multiple = false, accept, busy = false, variant = 'secondary', size = 'md', }) {
    const input = useRef(null);
    return (_jsxs(_Fragment, { children: [_jsx("input", { ref: input, type: "file", multiple: multiple, accept: accept, hidden: true, tabIndex: -1, onChange: (event) => {
                    const files = Array.from(event.target.files ?? []);
                    // Cleared, so choosing the same file again still fires a change.
                    event.target.value = '';
                    if (files.length)
                        onFiles(files);
                } }), _jsxs(Button, { variant: variant, size: size, busy: busy, onClick: () => input.current?.click(), children: [_jsx(Upload, { className: "h-4 w-4", "aria-hidden": true }), children] })] }));
}
const carriesFiles = (event) => event.dataTransfer.types.includes('Files');
/**
 * Makes an area, usually the file list, take dropped files. Only for a
 * pointer: the keyboard and speech path is the `UploadButton`, which must be
 * on the same screen. While files are dragged over it, the area shows `hint`
 * in an accent frame (Carbon: the drop zone's border "changes in color and
 * thickness"). Drags that carry no files, such as selected text, are ignored.
 */
export function FileDrop({ onFiles, hint, children, }) {
    const [over, setOver] = useState(false);
    // Enter and leave fire for every child crossed; the frame goes when the count is back at 0.
    const depth = useRef(0);
    return (_jsxs("div", { className: "relative", onDragEnter: (event) => {
            if (!carriesFiles(event))
                return;
            event.preventDefault();
            depth.current += 1;
            setOver(true);
        }, onDragOver: (event) => {
            if (carriesFiles(event))
                event.preventDefault();
        }, onDragLeave: (event) => {
            if (!carriesFiles(event))
                return;
            depth.current = Math.max(0, depth.current - 1);
            if (depth.current === 0)
                setOver(false);
        }, onDrop: (event) => {
            if (!carriesFiles(event))
                return;
            event.preventDefault();
            depth.current = 0;
            setOver(false);
            const files = Array.from(event.dataTransfer.files);
            if (files.length)
                onFiles(files);
        }, children: [children, over && (_jsx("div", { "aria-hidden": true, "data-drop-hint": true, className: "pointer-events-none absolute inset-0 grid place-items-center rounded-card border-2 border-dashed border-accent bg-accent-wash p-4 text-center text-sm font-medium text-accent", children: hint }))] }));
}
/**
 * One line per file being uploaded: spinner and progress bar while it runs,
 * a tick when it arrived, the reason in red when it failed. Carbon names the
 * same states for its file uploader (loading, uploaded, error). The bar is a
 * native `<progress>` named after the file; an error line is `role="alert"`.
 * The product announces the whole batch's result itself, as it does for any
 * running action.
 */
export function UploadList({ label, items }) {
    const labels = useLabels();
    return (_jsx("ul", { "aria-label": label, className: "divide-y divide-border rounded-card border border-border", children: items.map((item) => (_jsxs("li", { className: "grid grid-cols-[1rem_minmax(0,1fr)_auto] items-start gap-x-3 px-4 py-3 text-sm", children: [_jsx("span", { className: "flex h-5 items-center", children: item.state === 'uploading' ? (_jsx(LoaderCircle, { className: "spin h-4 w-4 text-muted", "aria-hidden": true })) : item.state === 'done' ? (_jsx(CircleCheck, { className: "h-4 w-4 text-success", "aria-hidden": true })) : (_jsx(CircleAlert, { className: "h-4 w-4 text-danger", "aria-hidden": true })) }), _jsxs("div", { className: "min-w-0", children: [_jsxs("p", { className: "font-medium break-words text-fg", children: [softBreaks(item.name), item.state === 'done' && _jsxs("span", { className: "sr-only", children: [", ", labels.uploaded] })] }), item.state === 'uploading' && (_jsx("progress", { "aria-label": item.name, value: item.progress, max: 1, className: item.progress === undefined
                                ? 'sr-only'
                                : 'mt-1.5 block h-1.5 w-full appearance-none overflow-hidden rounded-pill bg-border [&::-moz-progress-bar]:bg-accent [&::-webkit-progress-bar]:bg-border [&::-webkit-progress-value]:bg-accent' })), item.state === 'error' && item.error && (_jsx("p", { role: "alert", className: "mt-0.5 max-w-read text-danger", children: item.error }))] }), item.action ? _jsx("span", { className: "-my-2 flex items-center", children: item.action }) : _jsx("span", {})] }, item.key))) }));
}
