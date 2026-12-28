type Result = 'copied' | 'failed';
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
export declare function CopyButton({ value, label, className, result }: CopyProps): import("react").JSX.Element;
/**
 * A named value as one button, as wide as its place: for a phone, where the whole
 * field is the target. Three lines at most; the press copies all of it.
 */
export declare function CopyField({ name, value, label, className, result }: CopyProps & {
    readonly name: string;
}): import("react").JSX.Element;
export {};
