import { useState } from 'react';
import { Download, FolderInput, Pencil, RotateCw, SquarePen, Trash2, X } from 'lucide-react';
import {
  ActionBar,
  Breadcrumb,
  Button,
  FileDrop,
  FileList,
  IconButton,
  UploadButton,
  UploadList,
  type FileEntry,
  type UploadItem,
} from '../src';

/**
 * The parts of a file manager (spec 0001, v0.9.0), with long names and a deep
 * path, so the edge cases show. All of them are invented.
 */
const ICON = 'h-[18px] w-[18px]';

/** Edit and download only where they apply; rename and delete always, last. */
function EntryActions({
  entry,
}: {
  readonly entry: Pick<FileEntry, 'name' | 'kind'> & {
    readonly text?: boolean;
  };
}) {
  return (
    <>
      {entry.text && (
        <IconButton label={`Edit ${entry.name}`}>
          <SquarePen className={ICON} aria-hidden />
        </IconButton>
      )}
      {entry.kind === 'file' && (
        <IconButton label={`Download ${entry.name}`}>
          <Download className={ICON} aria-hidden />
        </IconButton>
      )}
      <IconButton label={`Rename ${entry.name}`}>
        <Pencil className={ICON} aria-hidden />
      </IconButton>
      <IconButton label={`Delete ${entry.name}`}>
        <Trash2 className={ICON} aria-hidden />
      </IconButton>
    </>
  );
}

const LONGEST =
  'our-wheelbarrow-old-tin-pot-and-new-vegetables-baskets-sunshine-beans-bean-flower-sheets-international-april-march-plan-summary-catalogue.png';

const RAW: readonly (Pick<FileEntry, 'name' | 'kind' | 'size' | 'modified'> & {
  readonly text?: boolean;
})[] = [
  { name: 'assets', kind: 'folder', modified: '2026-12-03 14:02' },
  { name: 'img', kind: 'folder', modified: '2026-12-18 09:40' },
  {
    name: 'index.html',
    kind: 'file',
    size: '4.2 KB',
    modified: '2026-12-19 21:15',
    text: true,
  },
  {
    name: 'styles.css',
    kind: 'file',
    size: '18.9 KB',
    modified: '2026-12-19 21:15',
    text: true,
  },
  {
    name: 'evening-concert-the-garden-neighbourhood-2020-photographically-4-1080x675.jpg.webp',
    kind: 'file',
    size: '212 KB',
    modified: '2026-11-30 08:01',
  },
  { name: LONGEST, kind: 'file', size: '1.4 MB', modified: '2026-10-02 17:44' },
  {
    name: 'favicon.ico',
    kind: 'file',
    size: '15 KB',
    modified: '2026-08-11 12:00',
  },
];

const toEntry = (raw: (typeof RAW)[number], i: number): FileEntry => ({
  key: `${i}-${raw.name}`,
  name: raw.name,
  kind: raw.kind,
  href: raw.kind === 'folder' ? `?path=${raw.name}` : undefined,
  size: raw.size,
  modified: raw.modified,
  actions: <EntryActions entry={raw} />,
});

const ENTRIES = RAW.map(toEntry);

/** A folder of 60 images, for the length of a real list. */
const MANY = Array.from({ length: 60 }, (_, i) =>
  toEntry(
    {
      name: `photo-${String(i + 1).padStart(3, '0')}.webp`,
      kind: 'file',
      size: `${(80 + i * 7) % 400} KB`,
      modified: '2026-12-01 10:00',
    },
    i,
  ),
);

const SHORT_TRAIL = [
  { label: 'lab.sunny.example', href: '?path=' },
  { label: 'img', href: '?path=img' },
];

/** A folder 16 levels below its site. */
const DEEP_TRAIL = [
  'shop.sunny.example',
  'my-archive',
  'gardens',
  'spring-work',
  'beds',
  'planting',
  'measurements',
  'greenhouses',
  'soil',
  'by-month',
  'summer',
  'vegetables',
  'greenhouses',
  'notes',
  'Greenhouses',
  'Notes',
  'FinalDraft',
].map((label, i, all) => ({
  label,
  href: `?path=${all.slice(1, i + 1).join('/')}`,
}));

const UPLOADS: UploadItem[] = [
  { key: 'a', name: 'hero.webp', state: 'uploading', progress: 0.42 },
  { key: 'b', name: 'video-intro-1080p.mp4', state: 'uploading' },
  { key: 'c', name: 'index.html', state: 'done' },
  {
    key: 'd',
    name: 'x.php',
    state: 'error',
    error: 'This file type is not allowed here. Static sites take HTML, CSS, scripts, images, fonts and media.',
    action: (
      <IconButton label="Remove x.php">
        <X className={ICON} aria-hidden />
      </IconButton>
    ),
  },
  {
    key: 'e',
    name: 'evening-concert-the-garden-neighbourhood-2020-photographically-4-1080x675.jpg.webp',
    state: 'error',
    error: 'The connection dropped. Try again.',
    action: (
      <IconButton label="Retry evening-concert-the-garden-neighbourhood-2020-photographically-4-1080x675.jpg.webp">
        <RotateCw className={ICON} aria-hidden />
      </IconButton>
    ),
  },
];

/** One entry nothing can be done with: it has no box. */
const WITH_LINK: readonly FileEntry[] = [
  ...ENTRIES,
  { key: 'elsewhere', name: 'elsewhere', kind: 'file', size: 'Link', modified: '2026-07-01 08:00', selectable: false },
];

function SelectionSample() {
  const [keys, setKeys] = useState<ReadonlySet<string>>(new Set([ENTRIES[1]!.key, ENTRIES[2]!.key]));
  const none = () => setKeys(new Set());
  return (
    <div>
      <p className="mb-1.5 max-w-read text-sm text-subtle">
        Several selected: a box in front of every entry and one for all, shift for a range, Escape to put it down. The
        entries' own actions stand back, the bar carries the ones for all of them
      </p>
      <FileList
        label="Files, two selected"
        entries={WITH_LINK}
        empty=""
        selection={{ keys, onChange: setKeys }}
      />
      {/* Room under the last entry, so the bar covers none that cannot be scrolled free. */}
      <div className="h-16" />
      {keys.size > 0 && (
        <ActionBar
          count={keys.size}
          total={ENTRIES.length}
          onClear={none}
          actions={[
            { key: 'move', label: 'Move or copy', icon: <FolderInput className="h-4 w-4" aria-hidden />, onSelect: none },
            { key: 'delete', label: 'Delete', icon: <Trash2 className="h-4 w-4" aria-hidden />, onSelect: none, tone: 'warning' },
          ]}
        />
      )}
    </div>
  );
}

export function FilesSample() {
  const [dropped, setDropped] = useState<UploadItem[]>([]);
  const [busy, setBusy] = useState(false);
  const take = (files: File[]) =>
    setDropped((current) => [
      ...current,
      ...files.map((f, i) => ({
        key: `${Date.now()}-${i}`,
        name: f.name,
        state: 'done' as const,
      })),
    ]);

  return (
    <>
      <div className="space-y-2">
        <p className="max-w-read text-sm text-subtle">
          Breadcrumb: a short path, and a deep one. Below 32rem the middle folds to an ellipsis.
        </p>
        <Breadcrumb label="Path, short" items={SHORT_TRAIL} />
        <Breadcrumb label="Path, deep" items={DEEP_TRAIL} />
        <div className="w-[358px] max-w-full rounded-field border border-border p-3">
          <Breadcrumb label="Path, deep, phone wide" items={DEEP_TRAIL} />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <UploadButton
            multiple
            busy={busy}
            onFiles={(files) => {
              setBusy(true);
              take(files);
              setTimeout(() => setBusy(false), 1500);
            }}
          >
            Upload files
          </UploadButton>
          <UploadButton onFiles={take} busy>
            Upload files
          </UploadButton>
          <span className="text-sm text-subtle">At rest and running.</span>
        </div>
        <FileDrop onFiles={take} hint="Drop to upload to lab.sunny.example">
          <FileList label="Files in lab.sunny.example" entries={ENTRIES} empty="" />
        </FileDrop>
        {dropped.length > 0 && <UploadList label="Dropped" items={dropped} />}
      </div>

      <div className="space-y-2">
        <p className="max-w-read text-sm text-subtle">
          Uploads: with a known share, running without one, arrived, and two failures with their way out.
        </p>
        <UploadList label="Uploads" items={UPLOADS} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="min-w-0">
          <p className="mb-1.5 max-w-read text-sm text-subtle">Empty folder</p>
          <FileList
            label="Files in img, empty"
            entries={[]}
            empty={
              <span className="inline-flex flex-col items-center gap-3">
                This folder is empty.
                <UploadButton size="sm" onFiles={take}>
                  Upload files
                </UploadButton>
              </span>
            }
          />
        </div>
        <div className="min-w-0">
          <p className="mb-1.5 max-w-read text-sm text-subtle">Loading</p>
          <FileList label="Files, loading" entries={[]} empty="" loading />
        </div>
        <div className="min-w-0">
          <p className="mb-1.5 max-w-read text-sm text-subtle">Error</p>
          <FileList
            label="Files, error"
            entries={[]}
            empty=""
            error={
              <span className="inline-flex flex-col items-center gap-3">
                The folder could not be read.
                <Button size="sm">Try again</Button>
              </span>
            }
          />
        </div>
      </div>

      <div>
        <p className="mb-1.5 max-w-read text-sm text-subtle">
          At a phone's width: kind and name, then size and date, then the actions, indented on the name
        </p>
        <div className="w-[358px] max-w-full">
          <FileList label="Files, phone wide" entries={ENTRIES} empty="" />
        </div>
      </div>

      <div>
        <p className="mb-1.5 max-w-read text-sm text-subtle">Many files: 60 entries, scrolled inside this sample only</p>
        <div
          role="region"
          aria-label="Many files"
          tabIndex={0}
          className="max-h-[28rem] overflow-y-auto rounded-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <FileList label="Files in photos" entries={MANY} empty="" />
        </div>
      </div>

      <SelectionSample />
    </>
  );
}
