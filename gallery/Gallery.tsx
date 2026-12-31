import { useState, type ReactNode } from 'react';
import {
  AlertTriangle,
  Archive,
  CircleCheck,
  CircleHelp,
  CirclePause,
  CircleX,
  Container,
  ExternalLink,
  FileCode,
  FolderOpen,
  GitBranch,
  HardDrive,
  Pause,
  Play,
  ScrollText,
  Server,
  ShieldAlert,
  ShieldX,
  Globe,
  Mail,
  Bell,
  Building2,
  Check,
  Gauge,
  Home,
  KeyRound,
  LogOut,
  Laptop,
  Pencil,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Tag,
  Trash2,
  UserCog,
  LockOpen,
} from 'lucide-react';
import wavingeye from '@wavingeye/brand/wavingeye/paths.json';
import {
  AccountMenu,
  ActionBar,
  AppFrame,
  AUTH_CARD,
  AuthShell,
  Avatar,
  AvatarSelector,
  Badge,
  BrandMark,
  Button,
  Card,
  CardTitle,
  Checkbox,
  ConfirmDialog,
  CopyButton,
  CopyField,
  Dialog,
  FIELD,
  FIELD_HINT,
  FIELD_INPUT,
  FIELD_INVALID,
  FIELD_LABEL,
  FILTER_PILL,
  filterPill,
  FloatingBar,
  FloatingBarNote,
  HexColorPicker,
  IconButton,
  Kbd,
  KindTile,
  LabelsProvider,
  Overline,
  Pager,
  Notice,
  Page,
  PageHeader,
  Person,
  Prose,
  Tile,
  Rail,
  Row,
  RowList,
  SEARCH_INPUT,
  SEARCH_PILL,
  SettingsCard,
  SkeletonCards,
  SkeletonLines,
  SkeletonRows,
  SkeletonTableRows,
  SplitButton,
  Table,
  ThemeToggle,
  Toast,
  Tooltip,
  TopBar,
  useThemeSync,
  useToast,
  Workspace,
  type TableColumn,
  type ThemeChoice,
} from '../src';
import { FilesSample } from './FilesSample';

/**
 * The component gallery: every shared component in every state it can be in,
 * on one page, with no server and no network behind it.
 *
 * It is the kit's product surface. Screenshotting product screens only ever
 * captures one state of each component at one width, so the gallery is what the
 * visual baselines, the state checks and the reviewing agent look at. A
 * component that is not here is not reviewed.
 */
function GalleryPane({ label }: { readonly label: string }) {
  return (
    <div className="grid h-full w-full place-items-center bg-surface text-xs uppercase tracking-wide text-subtle">
      {label}
    </div>
  );
}

/** A face, inline, so the picture state renders with no upload behind it. */
const SAMPLE_FACE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#2b5ce6"/><circle cx="32" cy="26" r="12" fill="#fbfaf8"/><path d="M8 64c0-13 11-20 24-20s24 7 24 20z" fill="#fbfaf8"/></svg>',
  );

const STATUS_OPTIONS = [
  { value: 'open', label: 'Open', current: true },
  { value: 'pending', label: 'Pending' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' },
];

const LOCK_OPTIONS = [
  { value: 'timer', label: 'Timer', description: 'Cannot be loosened until it runs out' },
  { value: 'text', label: 'Random text', description: 'Loosening means typing a random text', current: true },
  {
    value: 'remove',
    label: 'Remove the lock',
    tone: 'danger' as const,
    icon: <LockOpen className="h-3.5 w-3.5" />,
  },
];

function readTheme(): ThemeChoice {
  try {
    const stored = localStorage.getItem('wavingui.gallery.theme');
    return stored === 'dark' || stored === 'light' ? stored : 'system';
  } catch {
    return 'system';
  }
}

/** Long messages for the toast beside a rail, each with Undo: label, then message. */
export const LONG_TOASTS = [
  ['Show a long address', 'workshops.sunny.example disabled.'],
  ['Show a longer address', 'greenhouses-calendar.sunny.example disabled.'],
  ['Show a long sentence', 'Die Einstellungen wurden für alle überwachten Webseiten des Servers übernommen.'],
] as const;

/**
 * A real `AppFrame` with a rail and no global bar, as WavingPanel runs it, so the
 * toast can be seen and measured beside a rail at a phone's width (wavingui#40).
 * Its own page (`?frame`): the toast is fixed to the viewport, and a rail drawn
 * inside a gallery section is not the frame's.
 */
export function FrameSample() {
  const [theme, setTheme] = useState<ThemeChoice>(readTheme);
  const toast = useToast();
  useThemeSync(theme);
  return (
    <AppFrame
      rail={
        <Rail
          brand={<BrandMark mark={wavingeye.mark} label="WavingEye" />}
          items={[
            { id: 'home', label: 'Home', href: '#home', icon: <Home className="h-5 w-5" aria-hidden /> },
            { id: 'access', label: 'Access', href: '#access', icon: <KeyRound className="h-5 w-5" aria-hidden /> },
            { id: 'log', label: 'Log', href: '#log', icon: <ScrollText className="h-5 w-5" aria-hidden /> },
            { id: 'sites', label: 'Sites', href: '#sites', icon: <Globe className="h-5 w-5" aria-hidden />, active: true },
          ]}
          footer={
            <div className="flex flex-col items-center gap-2">
              <ThemeToggle choice={theme} onChange={setTheme} />
              <IconButton label="Sign out" tooltipSide="right">
                <LogOut className="h-[18px] w-[18px]" aria-hidden />
              </IconButton>
            </div>
          }
        />
      }
    >
      <Page>
        <PageHeader title="Sites" description="Every address the server answers." />
        <button
          type="button"
          onClick={() => toast.show({ message: '3 tickets moved to trash', undo: () => undefined })}
          className={FILTER_PILL}
        >
          Show one with Undo
        </button>
        {/* Messages that once ran under Undo on a phone (spec 0001, "Changed in v0.8.2"). */}
        <div className="mt-3 flex flex-wrap gap-2">
          {LONG_TOASTS.map(([label, message]) => (
            <button
              key={label}
              type="button"
              onClick={() => toast.show({ message, undo: () => undefined })}
              className={FILTER_PILL}
            >
              {label}
            </button>
          ))}
        </div>
      </Page>
    </AppFrame>
  );
}

export function Gallery() {
  const [theme, setTheme] = useState<ThemeChoice>(readTheme);
  const [brandColor, setBrandColor] = useState('#2563eb');
  const [unsetColor, setUnsetColor] = useState('');
  const [checked, setChecked] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [longOpen, setLongOpen] = useState(false);
  const [typeOpen, setTypeOpen] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [sitePaused, setSitePaused] = useState(false);
  const toast = useToast();
  const noop = () => undefined;
  useThemeSync(theme);

  // Stands in for a server call of two seconds, the range a running state is for.
  function switchSite() {
    setSwitching(true);
    setTimeout(() => {
      setSwitching(false);
      setSitePaused((was) => !was);
    }, 2000);
  }

  function changeTheme(next: ThemeChoice) {
    setTheme(next);
    try {
      localStorage.setItem('wavingui.gallery.theme', next);
    } catch {
      // Storage is a convenience here; the toggle still works without it.
    }
  }

  return (
    <div className="mx-auto max-w-[1080px] space-y-8 px-6 py-8 pb-24">
      <header className="flex items-start gap-4">
        <div className="flex-1">
          <h1 className="text-2xl font-semibold leading-tight text-fg">wavingui gallery</h1>
          <p className="mt-1.5 text-base text-muted">
            Every shared component in every state, in whichever theme is on.
          </p>
        </div>
        <ThemeToggle choice={theme} onChange={changeTheme} />
      </header>

      <Section title="Shell" note="Rail, global bar and theme toggle. The product says which rail item is active.">
        {/* Stands in for AppFrame with a bar, which sets the same 12px. 240px tall:
            at 224 the settings target at the foot was cut by 2px, and 6px once
            the mark moved down to the bar's centre. */}
        <div className="flex h-60 overflow-hidden rounded-field border border-border [--rail-top:0.75rem]">
          <Rail
            brand={<BrandMark mark={wavingeye.mark} label="WavingEye" />}
            items={[
              { id: 'home', label: 'Home', href: '#home', icon: <Home className="h-5 w-5" aria-hidden />, active: true },
              { id: 'limits', label: 'Limits', href: '#limits', icon: <Gauge className="h-5 w-5" aria-hidden /> },
              { id: 'locks', label: 'Locks', href: '#locks', icon: <ShieldCheck className="h-5 w-5" aria-hidden />, soon: true },
            ]}
            footer={
              <Tooltip label="Settings" side="right">
                <a href="#settings" aria-label="Settings" className="grid h-10 w-10 place-items-center rounded-[10px] text-muted transition-press hover:bg-surface-raised hover:text-fg">
                  <Settings className="h-5 w-5" aria-hidden />
                </a>
              </Tooltip>
            }
          />
          <div className="flex min-w-0 flex-1 flex-col">
            <TopBar>
              <span className="text-sm text-muted">Global bar</span>
              <ThemeToggle choice={theme} onChange={changeTheme} className="ml-auto" />
            </TopBar>
            <GalleryPane label="content" />
          </div>
        </div>
      </Section>

      <Section
        title="Account menu"
        note="Identity at the foot of the rail, and the menu that acts on it: the product's items, then sign-out, labelled. Collapsed, the trigger is the face alone and the menu opens over the content beside the rail, naming the account at its top. Expanded, it opens above the trigger at the trigger's width. With more than one organisation, the switch is a group of checked items and the chevrons become the switcher's pair."
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <p className="text-sm text-muted">Closed, expanded and collapsed:</p>
            <div className="flex h-80 overflow-hidden rounded-field border border-border">
              <Rail items={RAIL_ITEMS} footer={<AccountMenu collapsed person={GRACE} groups={ACCOUNT_GROUPS} onSignOut={noop} />} />
              <div className="flex w-full flex-col justify-end bg-surface p-2">
                <AccountMenu person={GRACE} context="Acme" groups={ACCOUNT_GROUPS} onSignOut={noop} />
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-muted">Open beside a collapsed rail:</p>
            <div className="flex h-80 overflow-hidden rounded-field border border-border">
              <Rail
                items={RAIL_ITEMS}
                footer={<AccountMenu collapsed defaultOpen person={ADA} groups={ACCOUNT_GROUPS} onSignOut={noop} />}
              />
              <GalleryPane label="content" />
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-muted">Open above, with an organisation switch:</p>
            <div className="flex h-80 overflow-hidden rounded-field border border-border">
              <div className="flex w-full flex-col justify-end bg-surface p-2">
                <AccountMenu
                  defaultOpen
                  person={{ ...ADA, email: 'ada@globex.example', imageUrl: SAMPLE_FACE }}
                  context="Acme"
                  groups={[ORGANISATIONS, ...ACCOUNT_GROUPS]}
                  onSignOut={noop}
                />
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section title="Brand mark" note="The product hands the kit its mark from @wavingeye/brand; the tile inverts in dark.">
        <div className="flex items-center gap-4">
          <BrandMark mark={wavingeye.mark} size="sm" />
          <BrandMark mark={wavingeye.mark} size="md" />
          <BrandMark mark={wavingeye.mark} size="lg" label="WavingEye" />
        </div>
      </Section>

      <Section title="Page header" note="Title, one line of description, actions on the right.">
        <PageHeader
          title="Limits"
          description="What each app and site may take from your day."
          actions={<Button variant="primary">New limit</Button>}
        />
      </Section>

      <Section title="Badges" note="Every tone, with and without an icon.">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="neutral">Neutral</Badge>
          <Badge tone="accent">Accent</Badge>
          <Badge tone="success" icon={<Check className="h-3 w-3" aria-hidden />}>Success</Badge>
          <Badge tone="warning" icon={<AlertTriangle className="h-3 w-3" aria-hidden />}>Warning</Badge>
          <Badge tone="danger">Danger</Badge>
        </div>
      </Section>

      <Section title="Checkbox" note="Unchecked, checked, partly checked.">
        <div className="flex items-center gap-6">
          <Checkbox checked={false} onChange={noop} label="Unchecked" />
          <Checkbox checked={checked} onChange={() => setChecked((v) => !v)} label="Checked" />
          <Checkbox checked={false} someChecked onChange={noop} label="Partly checked" />
        </div>
      </Section>

      <Section
        title="Icon buttons"
        note="Round, one glyph, named by a tooltip and an accessible name. Running: the glyph turns into a spinner, the button keeps its focus and takes no second click."
      >
        <div className="flex items-center gap-3">
          <IconButton label="Notifications">
            <Bell className="h-[18px] w-[18px]" aria-hidden />
          </IconButton>
          <IconButton label="Search" active>
            <Search className="h-[18px] w-[18px]" aria-hidden />
          </IconButton>
          <IconButton label="Add" disabled>
            <Plus className="h-[18px] w-[18px]" aria-hidden />
          </IconButton>
          <IconButton label="Pause example.com" busy>
            <Pause className="h-[18px] w-[18px]" aria-hidden />
          </IconButton>
        </div>
      </Section>

      <Section
        title="Copy buttons"
        note="One value to the clipboard. In a table the button stands before its value, so all buttons of a column share one place. On a phone the whole field is the button. The glyph turns into a tick for two seconds, or into a cross when the browser refuses."
      >
        <div className="space-y-4">
          <dl className="space-y-1 text-sm">
            {COPIES.map(({ name, value }) => (
              <div key={name} className="flex items-start gap-0.5">
                <dt className="w-20 shrink-0 py-2 text-muted">{name}</dt>
                <CopyButton value={value} label={`Copy ${name.toLowerCase()}`} />
                <dd className="line-clamp-2 min-w-0 pt-2 font-mono text-fg [overflow-wrap:anywhere]">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="max-w-[358px] space-y-2">
            {COPIES.map(({ name, value }) => (
              <CopyField key={name} name={name} value={value} label={`Copy ${name.toLowerCase()}`} />
            ))}
          </div>
        </div>
      </Section>

      <Section title="Confirm dialog" note="Only for what cannot be undone; everything else gets an undo toast.">
        <div className="flex flex-wrap items-center gap-6">
          <Button variant="danger" onClick={() => setConfirming(true)}>
            Delete limit
          </Button>
          <div className="flex items-center gap-2.5">
            <span className="text-sm text-muted">Its footer, standing:</span>
            <Button variant="secondary">Cancel</Button>
            <Button variant="danger-solid">Delete for good</Button>
          </div>
        </div>
        <ConfirmDialog
          open={confirming}
          title="Delete this limit?"
          body="Its history goes with it. This cannot be undone."
          confirmLabel="Delete limit"
          destructive
          onConfirm={() => setConfirming(false)}
          onCancel={() => setConfirming(false)}
        />
      </Section>

      <Section
        title="Dialog"
        note="A task in a modal: title, body and the buttons that end it. Opens and closes with a motion; Escape and the backdrop close it."
      >
        <Button variant="secondary" onClick={() => setDialogOpen(true)}>
          Lock for a while
        </Button>
        <Dialog
          open={dialogOpen}
          title="Lock with a timer"
          onClose={() => setDialogOpen(false)}
          footer={
            <>
              <Button variant="ghost" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={() => setDialogOpen(false)}>
                Lock for 1 hour
              </Button>
            </>
          }
        >
          <p className="mt-2.5 text-sm leading-relaxed text-muted">
            Until the timer runs out, the block can be tightened and not loosened.
          </p>
        </Dialog>
        <Button variant="secondary" className="ml-2.5" onClick={() => setLongOpen(true)}>
          Show every step
        </Button>
        <Dialog open={longOpen} title="Every step of the import" onClose={() => setLongOpen(false)} footer={<Button variant="secondary" onClick={() => setLongOpen(false)}>Close</Button>}>
          <ol className="mt-2.5 space-y-1.5 text-sm text-muted">
            {Array.from({ length: 36 }, (_, i) => (
              <li key={i}>Step {i + 1}: read, checked and written back.</li>
            ))}
          </ol>
        </Dialog>
        <Button variant="secondary" className="ml-2.5" onClick={() => setTypeOpen(true)}>
          Type to confirm
        </Button>
        <Dialog open={typeOpen} title="Delete this site?" onClose={() => setTypeOpen(false)} footer={<Button variant="secondary" onClick={() => setTypeOpen(false)}>Close</Button>}>
          <p className="text-sm text-muted">Its files go with it. This cannot be undone.</p>
          {/* An inline label in the products' own wrapper: the case that had no distance (spec 0009). */}
          <form className="mt-4 space-y-1.5" onSubmit={(e) => e.preventDefault()}>
            <label htmlFor="galleryTyped" className="text-sm text-muted">
              Type photos.example-family.example here to confirm
            </label>
            <input id="galleryTyped" className={FIELD_INPUT} autoComplete="off" />
          </form>
        </Dialog>
      </Section>

      <Section
        title="Brand colour"
        note="Free colour, not a palette entry: presets, a mixing surface and a hex field, all writing the same value."
      >
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted">Set:</span>
            <HexColorPicker
              label="Gallery brand colour"
              value={brandColor}
              onChange={setBrandColor}
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted">Unset, clearable:</span>
            <HexColorPicker
              label="Gallery optional colour"
              value={unsetColor}
              clearable
              onChange={setUnsetColor}
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted">Disabled:</span>
            <HexColorPicker
              label="Disabled brand colour"
              value="#16a34a"
              onChange={noop}
              disabled
            />
          </div>
        </div>

        {/* Open, so the presets, the mixing surface, the hue rail and the
            footer are reviewable without interaction. Each gets its own row
            with the popover's height reserved, or one would cover the next. */}
        <div className="space-y-2">
          <p className="text-sm text-muted">Open, a preset selected:</p>
          <div className="h-[470px]">
            <HexColorPicker
              label="Gallery open colour"
              value={brandColor}
              defaultOpen
              onChange={setBrandColor}
            />
          </div>
          <p className="text-sm text-muted">Open, nothing set, clearable:</p>
          <div className="h-[470px]">
            <HexColorPicker
              label="Gallery open optional colour"
              value={unsetColor}
              clearable
              defaultOpen
              onChange={setUnsetColor}
            />
          </div>
        </div>
      </Section>
      <Section
        title="Tooltip"
        note="The name of a control that shows only a glyph. Hover for 400ms or Tab to it; the native title did neither in under a second and never in a screenshot."
      >
        <div className="flex flex-wrap items-center gap-6">
          {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
            <Tooltip key={side} label={`Opens ${side}`} side={side}>
              <button
                type="button"
                aria-label={`Opens ${side}`}
                className="grid h-9 w-9 place-items-center rounded-pill border border-border text-muted"
              >
                <Bell className="h-4 w-4" aria-hidden />
              </button>
            </Tooltip>
          ))}
          <span className="max-w-read text-sm text-subtle">
            The bubble is `aria-hidden`: the trigger carries the name itself, and a description that
            repeats it makes the control announce twice.
          </span>
        </div>
      </Section>
      <Section
        title="Split button"
        note="One verb, plus the other values that verb could have set. The wide half can be spent while the caret stays live."
      >
        <div className="flex flex-wrap items-center gap-6">
          <SplitButton
            label="Resolve"
            icon={<Check className="h-4 w-4" aria-hidden />}
            onClick={noop}
            menuLabel="Other statuses"
            groupLabel="Status"
            options={STATUS_OPTIONS}
            onSelect={noop}
          />
          <SplitButton
            label="Resolved"
            icon={<Check className="h-4 w-4" aria-hidden />}
            disabled
            onClick={noop}
            menuLabel="Other statuses"
            groupLabel="Status"
            options={STATUS_OPTIONS}
            onSelect={noop}
          />
          <SplitButton
            label="Lock"
            onClick={noop}
            menuLabel="Lock with"
            groupLabel="Lock"
            options={LOCK_OPTIONS}
            onSelect={noop}
          />
          <span className="max-w-read text-sm text-subtle">
            A resolved ticket cannot be resolved again; putting it back to open is exactly what is
            wanted then, so the caret is never disabled with the verb.
          </span>
        </div>
      </Section>
      <Section
        title="Floating bar"
        note="One appearance, every user of it side by side, in each state it actually has. What is shared is surface, radius, border and shadow; what each caller composes is its own contents, because a divider with one empty side is a shape carried over without its purpose."
      >
        <div className="relative flex h-40 flex-col rounded-field border border-border bg-bg p-2">
          <p className="max-w-read text-sm text-subtle">A selection (floats clear of the edge)</p>
          <ActionBar
            count={3}
            total={12}
            onClear={noop}
            actions={[
              { key: 'tag', label: 'Tag', icon: <Tag className="h-4 w-4" aria-hidden />, onSelect: noop },
              { key: 'archive', label: 'Archive', icon: <Archive className="h-4 w-4" aria-hidden />, onSelect: noop },
              { key: 'trash', label: 'Delete', icon: <Trash2 className="h-4 w-4" aria-hidden />, onSelect: noop, tone: 'warning' },
            ]}
          />
        </div>
        <div className="relative flex h-40 flex-col rounded-field border border-border bg-bg p-2">
          <p className="max-w-read text-sm text-subtle">Role editor, unsaved changes (docked on the edge)</p>
          <FloatingBar role="group" inset={false} label="Save Admin">
            <Button size="sm" variant="primary">
              Save Admin
            </Button>
            <span className="px-2 text-sm text-muted">Discard</span>
            <FloatingBarNote>2 added, 1 removed</FloatingBarNote>
          </FloatingBar>
        </div>
        <div className="relative flex h-40 flex-col rounded-field border border-border bg-bg p-2">
          <p className="max-w-read text-sm text-subtle">
            Role editor, just saved (the confirmation and nothing else)
          </p>
          <FloatingBar role="group" inset={false} label="Save Admin">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap px-2 py-0.5 text-sm text-success">
              <Check className="h-4 w-4" aria-hidden />
              Saved
            </span>
          </FloatingBar>
        </div>
        <p className="max-w-read text-sm text-subtle">
          With nothing changed and nothing just saved, the role editor renders no bar at all: it
          would cover the last rows of the list to offer a button that cannot be pressed.
        </p>
      </Section>
      <Section
        title="Avatar"
        note="Three sizes and four tints, each tint meaning something: nobody in particular, us, an internal message, somebody who cannot sign in. There were five hand-written copies of this circle before, in four sizes."
      >
        <div className="flex flex-wrap items-center gap-4">
          <Avatar name="Ada Lovelace" size="sm" />
          <Avatar name="Ada Lovelace" size="md" />
          <Avatar name="Ada Lovelace" size="lg" />
          <Avatar name="Bo Brand" tone="accent" />
          <Avatar name="Internal note" tone="warning" />
          <Avatar name="Casey Gone" tone="quiet" />
          <Avatar name={null} />
          <Avatar name="Selected" tone="accent" className="bg-accent text-accent-on">
            <Check className="h-4 w-4" aria-hidden />
          </Avatar>
        </div>
      </Section>
      <Section
        title="Avatar as selector"
        note="What a list row wears instead of a checkbox column: the face. It swaps to a box on hover and on focus, a picked row keeps its box, and the rows that are not picked keep their faces - which is what Intercom does. On a touch screen a long-press opens selection mode and every row then shows its box. The box is in the DOM under its own name even while invisible, so it is reachable by keyboard and by a screen reader; hover one to see the swap."
      >
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex flex-col items-center gap-1.5">
            <AvatarSelector
              name="Ada Lovelace"
              selected={false}
              selecting={false}
              onChange={noop}
              label="Select HD-2026-0001"
            />
            <span className="text-xs text-subtle">at rest</span>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <AvatarSelector
              name="Ada Lovelace"
              selected={false}
              selecting
              onChange={noop}
              label="Select HD-2026-0002"
            />
            <span className="text-xs text-subtle">selection open, on touch</span>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <AvatarSelector
              name="Ada Lovelace"
              selected
              selecting
              onChange={noop}
              label="Select HD-2026-0003"
            />
            <span className="text-xs text-subtle">picked</span>
          </div>
        </div>
      </Section>
      <Section
        title="Toast"
        note="What replaced the browser confirmation on everything that can be taken back. One at a time, on the page's own surface (light on light, dark on dark), at the bottom centre over the page right of the rail and above a floating bar; on a phone the width of the page, past the rail where an AppFrame has one. A toast with nothing to lose leaves after six seconds counted down on screen and held under the pointer. One with an undo or an action stays until closed, unless the caller says the same is on the page, and an error always stays."
      >
        <div className="flex flex-wrap items-start gap-4">
          <Toast message="3 tickets moved to trash" undo={noop} onDismiss={noop} />
          <Toast message="Export started" countdown onDismiss={noop} />
          <Toast
            message="Merged into HD-2026-0297"
            action={{ label: 'Open it', run: noop }}
            onDismiss={noop}
          />
          <Toast message="The mailbox could not be reached" tone="error" onDismiss={noop} />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() =>
              toast.show({ message: '3 tickets moved to trash', undo: () => undefined })
            }
            className={FILTER_PILL}
          >
            Show one with Undo
          </button>
          <button
            type="button"
            onClick={() => toast.show({ message: 'Export started' })}
            className={FILTER_PILL}
          >
            Show one without
          </button>
          <button
            type="button"
            onClick={() => toast.show({ message: 'The mailbox could not be reached', tone: 'error' })}
            className={FILTER_PILL}
          >
            Show an error
          </button>
          <a href="?frame" className={FILTER_PILL}>
            In a frame with a rail
          </a>
        </div>
      </Section>
      <Section
        title="Workspace"
        note="UI level 3: the shape a queue-and-its-pick screen has. The template owns the geometry, a module passes the content, and both states are here because a picked record and a resting one are two different screens."
      >
        <div className="h-72 overflow-hidden rounded-field border border-border">
          <Workspace
            nav={<GalleryPane label="Queues" />}
            main={<GalleryPane label="List or table" />}
            resting={<p className="text-sm text-muted">Pick something to read it.</p>}
          />
        </div>
        <div className="h-72 overflow-hidden rounded-field border border-border">
          <Workspace
            nav={<GalleryPane label="Queues" />}
            main={<GalleryPane label="List or table" />}
            sidebarKey="one"
            sidebarTitle="A picked record"
            onCloseSidebar={noop}
            tabs={[
              { id: 'thread', label: 'Thread', content: <GalleryPane label="The conversation" /> },
              { id: 'details', label: 'Details', content: <GalleryPane label="Its attributes" /> },
            ]}
          />
        </div>
      </Section>
      <Section
        title="A person"
        note="One rule for who somebody is: name, else address, else a nothing the caller names. Two letters from two words, one from one, never a letter from an email domain. Both lines truncate. Somebody who cannot sign in is rendered, not hidden. There were six versions of this, which is what one requester rendered three ways on one screen is made of."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Person
            person={{ name: 'Nadia Bloom', email: 'nadia@example.com' }}
            secondary="nadia@example.com"
          />
          {/* With a picture, which is the state the same component reaches once
              somebody has uploaded one (#222 B.1). A data URL, so the gallery
              needs neither a signed-in person nor a stored object to show it. */}
          <Person
            person={{ name: 'Nadia Bloom', email: 'nadia@example.com', imageUrl: SAMPLE_FACE }}
            secondary="With a picture"
          />
          <Person person={{ email: 'ada.lovelace@example.com' }} secondary="No name on file" />
          <Person person={{}} whenNameless="Unknown sender" secondary="Wrote in from a form" />
          <Person
            person={{ name: 'Casey Colleague', email: 'casey@example.com', deactivated: true }}
            secondary="Deactivated, cannot sign in"
          />
          <Person
            person={{ name: 'Sam Owner', email: 'sam@example.com' }}
            size="md"
            tone="accent"
            secondary="Owner"
            badge={<span className="shrink-0 text-xs text-subtle">(you)</span>}
          />
          <Person
            person={{ name: 'A Requester With A Very Long Name Indeed' }}
            secondary="and a second line that also has more words in it than the column has room for"
          />
        </div>
      </Section>
      <Section
        title="Keyboard hints"
        note="One cap, wherever a shortcut is named. There were three renderings of this, and two of them were bare characters: a persona read the loose L on the layout toggle as a broken glyph, which is what a stray capital against a word looks like."
      >
        <div className="flex flex-wrap items-center gap-4">
          <Kbd>⌘K</Kbd>
          <Kbd>L</Kbd>
          <Kbd>#</Kbd>
          <span className="flex items-center gap-1.5 text-sm text-muted">
            Beside a label it annotates <Kbd>E</Kbd>
          </span>
        </div>
      </Section>
      <Section
        title="Buttons"
        note="Four variants, two sizes, and each one disabled beside itself. A fifth variant would be a fifth meaning. Running, each beside itself at rest: a spinner in place of the glyph, or over the words where there is none, at the same width, focus kept, no second click."
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="primary">
            <Plus className="h-4 w-4" aria-hidden />
            Primary
          </Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="danger">Delete</Button>
          <Button variant="warning">Add note</Button>
          <Button variant="ghost">Ghost</Button>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="primary" disabled>
            <Plus className="h-4 w-4" aria-hidden />
            Primary
          </Button>
          <Button variant="secondary" disabled>
            Secondary
          </Button>
          <Button variant="danger" disabled>
            Delete
          </Button>
          <Button variant="warning" disabled>
            Add note
          </Button>
          <Button variant="ghost" disabled>
            Ghost
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button size="sm" variant="primary">
            Small primary
          </Button>
          <Button size="sm" variant="secondary">
            Small secondary
          </Button>
          <Button size="sm" variant="danger">
            Small danger
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="primary">
            <Plus className="h-4 w-4" aria-hidden />
            Add site
          </Button>
          <Button variant="primary" busy>
            <Plus className="h-4 w-4" aria-hidden />
            Add site
          </Button>
          <Button variant="secondary">Save changes</Button>
          <Button variant="secondary" busy>
            Save changes
          </Button>
          <Button size="sm" variant="secondary">
            <Pause className="h-4 w-4" aria-hidden />
            Pause
          </Button>
          <Button size="sm" variant="secondary" busy>
            <Pause className="h-4 w-4" aria-hidden />
            Pause
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button size="sm" variant="secondary" busy={switching} onClick={switchSite}>
            {sitePaused ? <Play className="h-4 w-4" aria-hidden /> : <Pause className="h-4 w-4" aria-hidden />}
            {sitePaused ? 'Resume example.com' : 'Pause example.com'}
          </Button>
          <span className="text-sm text-subtle">Runs for two seconds when pressed.</span>
          {/* What is running is the product's to say, in a polite live region that is there before it speaks. */}
          <p role="status" className="sr-only">
            {switching ? (sitePaused ? 'Resuming example.com' : 'Pausing example.com') : ''}
          </p>
        </div>
      </Section>
      <Section
        title="Fields"
        note="One height, one radius, one focus treatment, whatever the control underneath is. Search and filter are pills instead, because they float on a pane rather than sitting in a form."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {/* No distance on any wrapper here: the field brings its own (spec 0009). */}
          <div>
            <label htmlFor="galleryEmpty" className={FIELD_LABEL}>Empty</label>
            <input id="galleryEmpty" aria-describedby="galleryEmptyHint" className={FIELD_INPUT} placeholder="you@company.com" readOnly />
            <p id="galleryEmptyHint" className={FIELD_HINT}>Used for sign-in and notifications.</p>
          </div>
          <div>
            <label htmlFor="galleryFilled" className={FIELD_LABEL}>Filled</label>
            <input id="galleryFilled" className={FIELD_INPUT} readOnly value="elena.brooks@sunny.example" />
          </div>
          <div>
            <label htmlFor="galleryRejected" className={FIELD_LABEL}>Rejected</label>
            <input id="galleryRejected" aria-invalid aria-describedby="galleryRejectedError" className={`${FIELD_INPUT} ${FIELD_INVALID}`} readOnly value="not-an-email" />
            <p id="galleryRejectedError" className="text-sm text-danger">That is not an email address.</p>
          </div>
          <div>
            <label htmlFor="galleryDisabled" className={FIELD_LABEL}>Disabled</label>
            <input id="galleryDisabled" className={FIELD_INPUT} disabled value="Cannot be changed" readOnly />
          </div>
          <div className="max-w-60">
            <label htmlFor="galleryWrapped" className={FIELD_LABEL}>A label too long for its line, which then takes a second one</label>
            <select id="galleryWrapped" aria-describedby="galleryWrappedHint" className={FIELD_INPUT} defaultValue="weekly">
              <option value="weekly">Every week</option>
            </select>
            <p id="galleryWrappedHint" className={FIELD_HINT}>A hint wraps as well and stays with the field above it.</p>
          </div>
          <div className="max-w-60">
            <label htmlFor="galleryNotes" className={FIELD_LABEL}>Several lines</label>
            <textarea id="galleryNotes" className={`${FIELD} h-20 py-2.5`} readOnly value="Sets its own height." />
          </div>
          <label className="flex items-center gap-2 text-sm text-muted">
            <span className="w-24 shrink-0">Time zone</span>
            <input className={FIELD_INPUT} readOnly value="Europe/Berlin" aria-label="Time zone, beside its field" />
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <label className={`${SEARCH_PILL} w-56`}>
            <Search className="h-4 w-4 shrink-0 text-subtle" aria-hidden />
            <input className={SEARCH_INPUT} placeholder="Search this queue…" readOnly />
          </label>
          <button type="button" className={FILTER_PILL}>
            Status
          </button>
          <button type="button" className={filterPill(true)}>
            Latest
          </button>
        </div>
      </Section>
      <Section
        title="Notices"
        note="A message that belongs to the page: what holds for it, or what an action on it came to. The tone is in the icon and the ground. 16px to whatever stands above and below."
      >
        <div>
          <p className={FIELD_HINT}>A line of explanation above the first box, as under the buttons of a file list.</p>
          <Notice>This site is bound to a repository. Every fetch replaces its files, so they can only be downloaded here.</Notice>
          <Notice tone="success">index.html is now called start.html.</Notice>
          <div className="mt-4 max-w-64">
            <Notice tone="success">photo-album.example-family.example is set up.</Notice>
          </div>
          <Notice tone="warning" action={<Button size="sm" variant="secondary">Try again</Button>}>
            The service has not answered for five minutes. What is shown may be out of date, and changes are not saved until it is back.
          </Notice>
          <Notice tone="danger">The name was not changed. A file with this name is already there.</Notice>
          {/* Labels as long as a translation makes them. */}
          <Notice
            tone="warning"
            action={
              <>
                <Button size="sm">Finish setting up a sync</Button>
                <Button size="sm">Show outdated calendars</Button>
              </>
            }
          >
            The calendar has not been synced since Monday, and a room was booked twice.
          </Notice>
          {/* A side column: narrow, whatever the window. */}
          <div className="my-4 max-w-80">
            <Notice tone="danger" action={<Button size="sm">Show the next free room</Button>}>
              The room was not booked. It is taken at that time.
            </Notice>
            <Notice
              tone="warning"
              action={
                <>
                  <Button size="sm">Finish setting up a sync</Button>
                  <Button size="sm">Show outdated calendars</Button>
                </>
              }
            >
              The calendar has not been synced since Monday.
            </Notice>
          </div>
          <p className="text-sm text-muted">What follows the box.</p>
        </div>
      </Section>
      <Section
        title="Cards"
        note="Elevation, not outline. The bordered variant is for a card that meets another filled surface, where a shadow has no ground to fall on."
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <Card padding="sm">
            <CardTitle description="A soft shadow on the page.">Plain</CardTitle>
            <p className="text-sm text-muted">Body text.</p>
          </Card>
          <Card padding="sm" bordered>
            <CardTitle description="Hairline plus shadow.">Bordered</CardTitle>
            <p className="text-sm text-muted">Body text.</p>
          </Card>
          <Card padding="sm" interactive>
            <CardTitle description="Rises under the pointer.">Interactive</CardTitle>
            <p className="text-sm text-muted">Body text.</p>
          </Card>
        </div>
        <div>
          <Overline>Overline</Overline>
          <p className="mt-1.5 text-sm text-fg">The label over a group of fields or tags.</p>
        </div>
      </Section>
      <Section
        title="Settings cards and rows"
        note="A card with icon, title and description, and the framed list of things the account holds. The own session carries the This device badge and no action; every other session offers Sign out. A passkey shows its reach and its date, with rename and remove. A row being renamed is replaced by its form. A card without an icon sets its description closer."
      >
        <div className="space-y-4 rounded-field bg-bg p-4">
          <SessionsCard />
          <SettingsCard
            icon={<KeyRound className="h-4 w-4 text-accent" aria-hidden />}
            title="Passkeys"
            description="Sign in with the device instead of a password. Each one is created on a device and may be synced by its keychain to the others."
          >
            <RowList label="Your passkeys">
              <Row
                primary="Work laptop"
                detail="Synced across devices · added 3 Dec 2026"
                action={
                  <div className="flex items-center gap-1">
                    <Button type="button" size="sm" variant="ghost" aria-label="Rename Work laptop">
                      <Pencil className="h-4 w-4" aria-hidden />
                    </Button>
                    <Button type="button" size="sm" variant="ghost" aria-label="Remove Work laptop">
                      <Trash2 className="h-4 w-4" aria-hidden />
                    </Button>
                  </div>
                }
              />
              <Row primary="Security key">
                <form className="flex min-w-0 flex-1 items-center gap-2" onSubmit={(e) => e.preventDefault()}>
                  <label htmlFor="galleryPasskeyName" className="sr-only">
                    Passkey name
                  </label>
                  <input id="galleryPasskeyName" defaultValue="Security key" className={`${FIELD_INPUT} h-8 max-w-xs`} />
                  <Button type="submit" size="sm" variant="primary">
                    Save
                  </Button>
                  <Button type="button" size="sm" variant="ghost">
                    Cancel
                  </Button>
                </form>
              </Row>
            </RowList>
          </SettingsCard>
          <SettingsCard title="Your password" description="Changing it asks for the current one first.">
            <p className="mt-4 text-sm text-muted">The form sits here.</p>
          </SettingsCard>
          <p className="max-w-read text-sm text-muted">In a list narrower than 384px, as on a 390px phone: the labels wrap as whole words and the action takes its own line under them.</p>
          <div className="max-w-[358px]">
            <SessionsCard phoneBrowser="Mobile Safari 18.2 on iOS" />
          </div>
        </div>
      </Section>
      <Section
        title="Auth frame"
        note="The frame every screen outside the app wears: the product's mark and wordmark, the card the form sits in, one line at the foot. It fills the viewport, as it does in the product."
      >
        <div className="overflow-hidden rounded-field border border-border">
          <AuthShell mark={wavingeye.mark} wordmark="WAVINGEYE" foot="The line the product puts at the foot.">
            <form className={AUTH_CARD} onSubmit={(e) => e.preventDefault()}>
              <div className="space-y-1.5">
                <label htmlFor="galleryEmail" className="text-sm text-muted">
                  Email
                </label>
                <input id="galleryEmail" type="email" placeholder="you@company.com" className={`h-[42px] ${FIELD_INPUT}`} />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="galleryPassword" className="text-sm text-muted">
                  Password
                </label>
                <input id="galleryPassword" type="password" placeholder="••••••••" className={`h-[42px] ${FIELD_INPUT}`} />
              </div>
              <Button type="submit" variant="primary" className="h-[42px] w-full text-sm">
                Sign in
              </Button>
              <div className="flex items-center gap-3 text-xs text-subtle">
                <span className="h-px flex-1 bg-border" />
                or
                <span className="h-px flex-1 bg-border" />
              </div>
              <Button type="button" className="h-[42px] w-full text-sm">
                <KeyRound className="h-4 w-4" aria-hidden />
                Sign in with a passkey
              </Button>
            </form>
          </AuthShell>
        </div>
      </Section>
      <Section
        title="Table"
        note="A native table, named by a caption. Sortable headers say which column sorts and which way. The actions column is named for screen readers only. Empty, loading and error replace the body with the product's own words. On a narrow screen the table scrolls inside its own region."
      >
        <Table
          label="Sessions"
          columns={SESSION_COLUMNS}
          rows={SESSIONS}
          rowKey={(s) => s.id}
          defaultSort={{ key: 'seen', direction: 'descending' }}
          empty="No sessions."
        />
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="min-w-0">
            <p className="mb-1.5 max-w-read text-sm text-subtle">Empty</p>
            <Table label="Sessions, empty" columns={SESSION_COLUMNS} rows={[]} rowKey={(s) => s.id} empty="Nobody is signed in." />
          </div>
          <div className="min-w-0">
            <p className="mb-1.5 max-w-read text-sm text-subtle">Loading</p>
            <Table label="Sessions, loading" columns={SESSION_COLUMNS} rows={[]} rowKey={(s) => s.id} empty="" loading />
          </div>
          <div className="min-w-0">
            <p className="mb-1.5 max-w-read text-sm text-subtle">Error</p>
            <Table
              label="Sessions, error"
              columns={SESSION_COLUMNS}
              rows={[]}
              rowKey={(s) => s.id}
              empty=""
              error={
                <span className="inline-flex items-center gap-3">
                  Sessions could not be loaded.
                  <Button size="sm" variant="secondary">
                    Try again
                  </Button>
                </span>
              }
            />
          </div>
        </div>
        <div>
          <p className="mb-1.5 max-w-read text-sm text-subtle">At 320px: the table scrolls, the page does not</p>
          <div className="w-[320px] max-w-full rounded-field border border-border">
            <Table label="Sessions, narrow" columns={SESSION_COLUMNS} rows={SESSIONS} rowKey={(s) => s.id} empty="" />
          </div>
        </div>
        <div className="space-y-3">
          <p className="max-w-read text-sm text-subtle">
            Columns with a width keep their x position: kind, status and actions are sized, the address takes the rest. Short
            names, long names and empty line up.
          </p>
          <Table label="Sites, short names" columns={SITE_COLUMNS} rows={SITES.slice(0, 2)} rowKey={(s) => s.host} empty="" />
          <Table label="Sites, long names" columns={SITE_COLUMNS} rows={SITES.slice(2)} rowKey={(s) => s.host} empty="" />
          <Table label="Sites, empty" columns={SITE_COLUMNS} rows={[]} rowKey={(s) => s.host} empty="No sites yet." />
        </div>
      </Section>
      <Section
        title="Files"
        note="The parts of a file manager: a breadcrumb for the path, the entries of a folder with kind, name, size, date and actions, an upload button with its running state, a drop target, and one line per upload. Names break only after a dot, a hyphen or a slash, never mid word. Empty, loading and error replace the list with the product's own words."
      >
        <FilesSample />
      </Section>
      <Section
        title="Skeletons"
        note="The shape of what is coming, not the word Loading. Each one mirrors the layout it stands in, and none of them appears before the wait passes 300ms."
      >
        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <p className="mb-1.5 max-w-read text-sm text-subtle">List rows (the queue)</p>
            <Card padding="none" className="overflow-hidden py-1.5">
              <SkeletonRows rows={3} />
            </Card>
          </div>
          <div>
            <p className="mb-1.5 max-w-read text-sm text-subtle">Table rows (contacts)</p>
            <Card padding="none" className="overflow-hidden py-1.5">
              <SkeletonTableRows rows={3} />
            </Card>
          </div>
          <div>
            <p className="mb-1.5 max-w-read text-sm text-subtle">Stat cards (the dashboard)</p>
            <div className="grid grid-cols-2 gap-3">
              <SkeletonCards cards={2} />
            </div>
          </div>
          <div>
            <p className="mb-1.5 max-w-read text-sm text-subtle">Lines (a record's fields)</p>
            <Card padding="sm">
              <SkeletonLines lines={4} />
            </Card>
          </div>
        </div>
      </Section>

      <Section title="Tiles" note="Entry points to pages: the whole tile is the link. Rows below sm; the row layout at every width for search hits.">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Tile href="#mail" title="Mail" icon={<Mail className="h-5 w-5" />} description="Mailboxes, aliases and forwards" />
          <Tile href="#sites" title="Sites and Caddy" icon={<Globe className="h-5 w-5" />} description="Static sites, certificates and the proxy in front of them" />
          <Tile href="#backup" title="Backup" icon={<Archive className="h-5 w-5" />} description="Nightly restic run to the NAS" />
        </div>
        <Tile href="#backup" layout="row" title="Backup" icon={<Archive className="h-5 w-5" />} meta="Security and care" description={<>… check that the last <mark>backup</mark> ran: read the newest line of the log …</>} />
        <p className="max-w-read text-sm text-subtle">
          Entry tiles for the sections of one record: the icon centred on a title and one line saying where the section
          stands. The entry that destroys is red and comes last.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Tile href="#files" layout="entry" title="Files" icon={<FolderOpen className="h-5 w-5" />} description="See and change the content" />
          <Tile href="#access" layout="entry" title="Requests" icon={<ScrollText className="h-5 w-5" />} description="The latest requests" />
          <Tile href="#names" layout="entry" title="More addresses" icon={<Globe className="h-5 w-5" />} description="www.example.com" />
          <Tile href="#repo" layout="entry" title="Repository" icon={<GitBranch className="h-5 w-5" />} description="Not connected" />
          <Tile href="#delete" layout="entry" tone="danger" title="Delete site" icon={<Trash2 className="h-5 w-5" />} description="Remove the content and its DNS records" />
        </div>
        <p className="max-w-read text-sm text-subtle">
          A state in the icon square: its colour and its own glyph. Warning and danger colour the line too; success keeps it
          quiet.
        </p>
        <div className="grid gap-3 lg:grid-cols-3">
          <Tile href="#cert" layout="entry" state="success" title="Certificate" icon={<ShieldCheck className="h-5 w-5" />} description="Valid until 4 Mar 2027" />
          <Tile href="#cert" layout="entry" state="warning" title="Certificate" icon={<ShieldAlert className="h-5 w-5" />} description="Expires in 9 days" />
          <Tile href="#cert" layout="entry" state="danger" title="Certificate" icon={<ShieldX className="h-5 w-5" />} description="Expired on 2 Dec 2026" />
        </div>
        <p className="max-w-read text-sm text-subtle">
          Status tiles for a start page: cause lines in place of a description, each whole, at most two and then a count of
          the rest in the state colour. The meta line sits at the bottom, so a row of tiles lines it up.
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-testid="status-tiles">
          <Tile href="#backup" title="Backup" state="success" icon={<ShieldCheck className="h-5 w-5" />} lines={['Snapshot 3f9a1c2e saved, no errors.']} meta="As of 2 hours ago (20 Dec 2026, 07:00)" />
          <Tile href="#updates" title="Automatic updates" state="warning" icon={<ShieldAlert className="h-5 w-5" />} lines={['hikaru-w2a-db: compose file does not match', 'kutt-redis: started without compose']} meta="Last run: yesterday, 22:35" />
          <Tile
            href="#updates"
            title="Automatic updates"
            state="danger"
            icon={<ShieldX className="h-5 w-5" />}
            lines={['PHP image: build failed', 'typebot-typebot-db-1: image not pulled', 'hikaru-w2a-db: compose file does not match', 'kutt-redis: started without compose']}
            meta="Last run: yesterday, 22:35"
          />
        </div>
        <p className="max-w-read text-sm text-subtle">A status tile without a page of its own: no href, the same look, no link, no hover lift.</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-testid="status-tiles-plain">
          <Tile title="Disk and memory" state="success" icon={<ShieldCheck className="h-5 w-5" />} lines={['Disk 48 % used, 102 GB free.']} meta="As of 2 hours ago (20 Dec 2026, 07:00)" />
        </div>
      </Section>

      <Section title="Prose" note="Documentation text rendered from Markdown: headings, lists, a table, inline code and a code block with its copy button.">
        <Prose html={PROSE_SAMPLE} />
      </Section>

      <Section
        title="Kind tiles"
        note="What kind of thing a row is: a tinted square with a glyph, or a short word where no neutral glyph exists. Not a control: no hover, no focus, nothing on a press. A tooltip and an accessible name say the kind. Beside the icon buttons it stands apart by its tint."
      >
        <div className="flex flex-wrap items-center gap-3">
          {KINDS.map((kind) => (
            <KindTile key={kind.label} label={kind.label}>
              {kind.glyph}
            </KindTile>
          ))}
          <span className="mx-2 h-6 w-px bg-border" aria-hidden />
          <IconButton label="Open example.com">
            <ExternalLink className="h-[18px] w-[18px]" aria-hidden />
          </IconButton>
          <IconButton label="Pause example.com">
            <Pause className="h-[18px] w-[18px]" aria-hidden />
          </IconButton>
        </div>
      </Section>

      <Section
        title="Rows with a kind and a status"
        note="A kind before the labels, a status at the end of the first line, and the actions right aligned. From a list 384px wide everything shares one line; narrower, the actions take a line of their own at the right. A name too long to sit beside the status pushes the status to the next line, still at the right, and is never cut. In a wide list the status moves with the number of actions; where it must line up, use a table with widths."
      >
        <div className="space-y-4 rounded-field bg-bg p-4">
          <SiteRows />
          <p className="text-sm text-muted">In a list narrower than 384px, as on a 390px phone:</p>
          <div className="max-w-[358px]">
            <SiteRows />
          </div>
          <p className="text-sm text-muted">The status on its own line under the address instead, in the detail slot:</p>
          <div className="max-w-[358px]">
            <SiteRows statusBelow />
          </div>
        </div>
      </Section>

      <Section
        title="Pager"
        note="Under a paged list: which entries are shown, and one step either way. A step that leads nowhere is disabled. With one page or less there is no bar at all. The words come from the labels, here once in English and once in German."
      >
        <div className="space-y-4">
          <Pager offset={0} pageSize={50} total={1284} onNewer={noop} onOlder={noop} />
          <Pager offset={50} pageSize={50} total={120} onNewer={noop} onOlder={noop} />
          <Pager offset={100} pageSize={50} total={120} onNewer={noop} onOlder={noop} />
          <LabelsProvider labels={GERMAN_PAGER}>
            <Pager offset={0} pageSize={50} total={1284} onNewer={noop} onOlder={noop} />
          </LabelsProvider>
          <div className="max-w-[358px]">
            <LabelsProvider labels={GERMAN_PAGER}>
              <Pager offset={50} pageSize={50} total={1284} onNewer={noop} onOlder={noop} />
            </LabelsProvider>
          </div>
        </div>
      </Section>

      <Section
        title="Rail beside a page"
        note="A frame without a global bar, 640px tall like a phone held upright. On a phone the brand mark sits level with the page title: the rail starts at the page's own padding, 16px. From sm the mark sits 12px from the top, as far as from the rail's sides. Five destinations and two controls at the foot still fit."
      >
        <div className="flex h-[640px] overflow-hidden rounded-field border border-border bg-bg">
          <Rail
            brand={<BrandMark mark={wavingeye.mark} label="WavingEye" />}
            items={[
              { id: 'home', label: 'Home', href: '#home', icon: <Home className="h-5 w-5" aria-hidden /> },
              { id: 'access', label: 'Access', href: '#access', icon: <KeyRound className="h-5 w-5" aria-hidden /> },
              { id: 'log', label: 'Log', href: '#log', icon: <ScrollText className="h-5 w-5" aria-hidden /> },
              { id: 'sites', label: 'Sites', href: '#sites', icon: <Globe className="h-5 w-5" aria-hidden />, active: true },
              { id: 'wiki', label: 'Wiki', href: '#wiki', icon: <Archive className="h-5 w-5" aria-hidden /> },
            ]}
            footer={
              <div className="flex flex-col items-center gap-2">
                <ThemeToggle choice={theme} onChange={changeTheme} />
                <IconButton label="Sign out" tooltipSide="right">
                  <LogOut className="h-[18px] w-[18px]" aria-hidden />
                </IconButton>
              </div>
            }
          />
          <div className="min-w-0 flex-1">
            <Page>
              <PageHeader title="Sites" description="Every address the server answers." />
            </Page>
          </div>
        </div>
      </Section>

      <Section
        title="Rail in a low window"
        note="352px tall, as a phone held sideways. The destinations scroll and fade at each end where more follow; the brand and the controls at the foot stay. The active destination is in view: the first, the fifth and the last of seven."
      >
        <div className="flex gap-3 sm:gap-6">
          {['home', 'containers', 'wiki'].map((active) => (
            <div key={active} className="flex h-88 min-w-0 flex-1 overflow-hidden rounded-field border border-border">
              <Rail
                brand={<BrandMark mark={wavingeye.mark} label="WavingEye" />}
                items={[
                  { id: 'home', label: 'Home', href: '#home', icon: <Home className="h-5 w-5" aria-hidden /> },
                  { id: 'access', label: 'Access', href: '#access', icon: <KeyRound className="h-5 w-5" aria-hidden /> },
                  { id: 'log', label: 'Log', href: '#log', icon: <ScrollText className="h-5 w-5" aria-hidden /> },
                  { id: 'sites', label: 'Sites', href: '#sites', icon: <Globe className="h-5 w-5" aria-hidden /> },
                  { id: 'containers', label: 'Containers', href: '#containers', icon: <Container className="h-5 w-5" aria-hidden /> },
                  { id: 'mail', label: 'Mail', href: '#mail', icon: <Mail className="h-5 w-5" aria-hidden /> },
                  { id: 'wiki', label: 'Wiki', href: '#wiki', icon: <Archive className="h-5 w-5" aria-hidden /> },
                ].map((item) => ({ ...item, active: item.id === active }))}
                footer={
                  <div className="flex flex-col items-center gap-2">
                    <ThemeToggle choice={theme} onChange={changeTheme} />
                    <IconButton label="Sign out" tooltipSide="right">
                      <LogOut className="h-[18px] w-[18px]" aria-hidden />
                    </IconButton>
                  </div>
                }
              />
              <GalleryPane label="content" />
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}

const GERMAN_PAGER = {
  pagination: 'Seiten',
  pagerRange: (first: number, last: number, total: number) =>
    `Einträge ${first.toLocaleString('de-DE')} bis ${last.toLocaleString('de-DE')} von ${total.toLocaleString('de-DE')}`,
  newer: 'Neuere',
  older: 'Ältere',
};

/** Invented values: a short one, an address, and a long one that is cut on the screen. */
const COPIES = [
  { name: 'Host', value: '@' },
  { name: 'Value', value: '203.0.113.10' },
  { name: 'Key', value: `v=DKIM1; k=rsa; p=${'SampleKeyNotReal'.repeat(14)}` },
];

const KINDS = [
  { label: 'Static site', glyph: <FileCode className="h-4 w-4" aria-hidden /> },
  { label: 'Container', glyph: <Container className="h-4 w-4" aria-hidden /> },
  { label: 'NAS', glyph: <HardDrive className="h-4 w-4" aria-hidden /> },
  { label: 'System', glyph: <Server className="h-4 w-4" aria-hidden /> },
  { label: 'PHP site', glyph: 'PHP' },
];

type SiteStatus = 'running' | 'fault' | 'paused' | 'unchecked';

interface SiteRow {
  readonly host: string;
  readonly kind: (typeof KINDS)[number];
  readonly status: SiteStatus;
  readonly files: boolean;
}

const SITES: SiteRow[] = [
  { host: 'example.com', kind: KINDS[0]!, status: 'running', files: true },
  { host: 'app.example.com', kind: KINDS[1]!, status: 'fault', files: false },
  { host: 'a-much-longer-hostname.example.com', kind: KINDS[4]!, status: 'paused', files: false },
  { host: 'files.example.org', kind: KINDS[0]!, status: 'unchecked', files: true },
];

const STATUS: Record<SiteStatus, ReactNode> = {
  running: (
    <Badge tone="success" icon={<CircleCheck className="h-3 w-3" aria-hidden />}>
      Running
    </Badge>
  ),
  fault: (
    <Badge tone="danger" icon={<CircleX className="h-3 w-3" aria-hidden />}>
      Fault
    </Badge>
  ),
  paused: (
    <Badge tone="neutral" icon={<CirclePause className="h-3 w-3" aria-hidden />}>
      Paused
    </Badge>
  ),
  unchecked: (
    <Badge tone="neutral" icon={<CircleHelp className="h-3 w-3" aria-hidden />}>
      Unchecked
    </Badge>
  ),
};

/** The row actions: files and delete only where the kind has them, open and pause always, last. */
function SiteActions({ site }: { readonly site: SiteRow }) {
  const paused = site.status === 'paused';
  return (
    <div className="flex items-center justify-end gap-1">
      {site.files && (
        <>
          <IconButton label={`Delete ${site.host}`}>
            <Trash2 className="h-[18px] w-[18px]" aria-hidden />
          </IconButton>
          <IconButton label={`Files of ${site.host}`}>
            <FolderOpen className="h-[18px] w-[18px]" aria-hidden />
          </IconButton>
        </>
      )}
      <IconButton label={`Open ${site.host}`}>
        <ExternalLink className="h-[18px] w-[18px]" aria-hidden />
      </IconButton>
      <IconButton label={`${paused ? 'Resume' : 'Pause'} ${site.host}`}>
        {paused ? <Play className="h-[18px] w-[18px]" aria-hidden /> : <Pause className="h-[18px] w-[18px]" aria-hidden />}
      </IconButton>
    </div>
  );
}

const SITE_COLUMNS: TableColumn<SiteRow>[] = [
  {
    key: 'kind',
    header: 'Kind',
    width: '4.5rem',
    cell: (s) => <KindTile label={s.kind.label}>{s.kind.glyph}</KindTile>,
  },
  { key: 'host', header: 'Address', rowHeader: true, cell: (s) => s.host },
  { key: 'status', header: 'Status', width: '9rem', cell: (s) => STATUS[s.status] },
  { key: 'actions', header: 'Actions', headerHidden: true, align: 'end', width: '12rem', cell: (s) => <SiteActions site={s} /> },
];

/** The sites as list rows, drawn at the gallery's width and at a phone's. */
function SiteRows({ statusBelow = false }: { readonly statusBelow?: boolean }) {
  return (
    <RowList label={statusBelow ? 'Sites, status below' : 'Sites'}>
      {SITES.map((site) => (
        <Row
          key={site.host}
          leading={<KindTile label={site.kind.label}>{site.kind.glyph}</KindTile>}
          primary={site.host}
          trailing={statusBelow ? undefined : STATUS[site.status]}
          detail={statusBelow ? STATUS[site.status] : undefined}
          actionAlign="end"
          action={<SiteActions site={site} />}
        />
      ))}
    </RowList>
  );
}

interface SessionRow {
  readonly id: string;
  readonly device: string;
  readonly started: string;
  readonly seen: string;
}

const SESSIONS: SessionRow[] = [
  { id: 'laptop', device: 'Laptop', started: '2026-12-05 09:12', seen: '2026-12-05 15:40' },
  { id: 'phone', device: 'Phone', started: '2026-12-05 14:03', seen: '2026-12-05 14:20' },
  { id: 'tablet', device: 'Tablet', started: '2026-12-04 21:47', seen: '2026-12-04 22:05' },
];

const SESSION_COLUMNS: TableColumn<SessionRow>[] = [
  { key: 'device', header: 'Device', cell: (s) => s.device, rowHeader: true, sort: (a, b) => a.device.localeCompare(b.device) },
  { key: 'started', header: 'Started', cell: (s) => s.started, sort: (a, b) => a.started.localeCompare(b.started) },
  { key: 'seen', header: 'Last active', cell: (s) => s.seen, sort: (a, b) => a.seen.localeCompare(b.seen) },
  {
    key: 'actions',
    header: 'Actions',
    headerHidden: true,
    align: 'end',
    cell: (s) => (
      <IconButton label={`End session on ${s.device}`}>
        <Trash2 className="h-4 w-4" aria-hidden />
      </IconButton>
    ),
  },
];

const RAIL_ITEMS = [
  { id: 'home', label: 'Home', href: '#home', icon: <Home className="h-5 w-5" aria-hidden />, active: true },
  { id: 'limits', label: 'Limits', href: '#limits', icon: <Gauge className="h-5 w-5" aria-hidden /> },
];

const ADA = { name: 'Ada Lovelace', email: 'ada@acme.example' };
const GRACE = { name: 'Grace Hopper', email: 'grace@acme.example' };

const ACCOUNT_GROUPS = [
  {
    items: [
      { label: 'Profile', icon: <UserCog className="h-4 w-4 shrink-0" aria-hidden />, onSelect: () => undefined },
      { label: 'Security', icon: <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden />, onSelect: () => undefined },
    ],
  },
];

const PROSE_SAMPLE = `<h2>Check the state</h2>
<p>Run this on the server. A healthy answer lists one snapshot per night; the newest is from <code>03:00</code> today.</p>
<pre><code>sudo restic -r /srv/backup snapshots --latest 3
sudo systemctl status day-backup.timer
</code></pre>
<h3>Where it lives</h3>
<table><thead><tr><th>What</th><th>Path</th></tr></thead><tbody>
<tr><td>Script</td><td><code>/opt/store/copies/day-backup.sh</code></td></tr>
<tr><td>Password</td><td><code>/root/.backup-password</code></td></tr>
</tbody></table>
<ul><li>Backups run nightly.</li><li>A failure sends a notification.</li></ul>
<ol><li>Open the tunnel.</li><li>Sign in over SSH.</li></ol>`;

const ORGANISATIONS = {
  label: 'Organizations',
  items: ['Acme', 'Globex'].map((name) => ({
    label: name,
    icon: <Building2 className="h-4 w-4 shrink-0" aria-hidden />,
    checked: name === 'Acme',
    onSelect: () => undefined,
  })),
};

/** The sessions card, drawn twice: at the gallery's width and at a phone's. */
function SessionsCard({ phoneBrowser = 'Safari' }: { readonly phoneBrowser?: string }) {
  return (
    <SettingsCard
      icon={<Laptop className="h-4 w-4 text-accent" aria-hidden />}
      title="Where you are signed in"
      description="Every session this account holds. End one you do not recognise, or end all of them, including this one."
    >
      <RowList label="Your sessions">
        <Row
          primary="Linux"
          secondary="Firefox"
          badges={<Badge tone="accent">This device</Badge>}
          detail="203.0.113.7 · last active just now"
        />
        <Row
          primary="iPhone"
          secondary={phoneBrowser}
          detail="198.51.100.24 · last active 2 hours ago"
          action={
            <Button type="button" size="sm" variant="ghost">
              Sign out
            </Button>
          }
        />
        <Row
          primary="curl"
          secondary=""
          badges={<Badge tone="neutral">Not a browser</Badge>}
          detail="No address recorded · last active yesterday"
          action={
            <Button type="button" size="sm" variant="ghost">
              Sign out
            </Button>
          }
        />
      </RowList>
    </SettingsCard>
  );
}

function Section({
  title,
  note,
  children,
}: {
  readonly title: string;
  readonly note?: string;
  readonly children: ReactNode;
}) {
  return (
    <section className="space-y-4 rounded-card bg-surface p-5 shadow-card sm:p-6">
      <div>
        <h2 className="text-base font-semibold text-fg">{title}</h2>
        {note && <p className="mt-1 max-w-read text-sm text-subtle">{note}</p>}
      </div>
      {children}
    </section>
  );
}
