import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext } from 'react';
export const ENGLISH = {
    close: 'Close',
    details: 'Details',
    dismiss: 'Dismiss',
    undo: 'Undo',
    loading: 'Loading',
    deselect: 'Deselect (Esc)',
    deselectAll: 'Deselect all',
    selected: (count, total) => (total === undefined ? `${count} selected` : `${count}/${total} selected`),
    actionsFor: (subject) => `Actions for ${subject}`,
    customColour: 'Custom colour',
    noColour: 'No colour set',
    saturationBrightness: 'Saturation and brightness',
    hue: 'Hue',
    navigation: 'Navigation',
    comingSoon: (label) => `${label}, coming soon`,
    switchTheme: (to) => `Switch to the ${to} theme`,
    account: 'Account',
    accountOf: (email) => `Account: ${email}`,
    signedIn: 'Signed in',
    signOut: 'Sign out',
    copyCode: 'Copy code',
    copied: 'Copied',
    notCopied: 'Could not copy',
    pagination: 'Pages',
    pagerRange: (first, last, total) => `Entries ${first.toLocaleString('en')} to ${last.toLocaleString('en')} of ${total.toLocaleString('en')}`,
    newer: 'Newer',
    older: 'Older',
    folder: 'Folder',
    file: 'File',
    size: 'Size',
    modified: 'Modified',
    selectAll: 'Select all',
    selectEntry: (name) => `Select ${name}`,
    uploaded: 'Uploaded',
    moreLines: (count) => `and ${count} more`,
};
const LabelsContext = createContext(ENGLISH);
export function LabelsProvider({ labels, children, }) {
    return _jsx(LabelsContext.Provider, { value: { ...ENGLISH, ...labels }, children: children });
}
export function useLabels() {
    return useContext(LabelsContext);
}
