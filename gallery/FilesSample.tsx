import { useState } from 'react';
import { Download, Pencil, RotateCw, SquarePen, Trash2, X } from 'lucide-react';
import {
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
 * The parts of a file manager (spec 0001, v0.9.0), with the longest names and
 * the deepest path found on the server on 2026-12-20, so the edge cases are
 * real ones.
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
  'png-transparent-red-map-pin-art-gps-navigation-systems-computer-icons-icon-design-places-miscellaneous-angle-image-file-formats-thumbnail.png';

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
    name: 'antonio-vivaldi-der-sommer-sommerkonzert-2009-vogelperspektive-4-1080x675.jpg.webp',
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
  { label: 'lab.wavingeye.com', href: '?path=' },
  { label: 'img', href: '?path=img' },
];

/** The deepest folder under /srv/www on 2026-12-20, 15 levels below the site. */
const DEEP_TRAIL = [
  'gymp.wavingeye.com',
  'wp-content',
  'plugins',
  'wp-webhooks',
  'core',
  'includes',
  'integrations',
  'woocommerce',
  'misc',
  'rest-api',
  'vendor',
  'automattic',
  'woocommerce',
  'tests',
  'WooCommerce',
  'Tests',
  'HttpClient',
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
    name: 'antonio-vivaldi-der-sommer-sommerkonzert-2009-vogelperspektive-4-1080x675.jpg.webp',
    state: 'error',
    error: 'The connection dropped. Try again.',
    action: (
      <IconButton label="Retry antonio-vivaldi-der-sommer-sommerkonzert-2009-vogelperspektive-4-1080x675.jpg.webp">
        <RotateCw className={ICON} aria-hidden />
      </IconButton>
    ),
  },
];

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
          Breadcrumb: a short path, and the deepest real one. Below 32rem the middle folds to an ellipsis.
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
        <FileDrop onFiles={take} hint="Drop to upload to lab.wavingeye.com">
          <FileList label="Files in lab.wavingeye.com" entries={ENTRIES} empty="" />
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
    </>
  );
}
