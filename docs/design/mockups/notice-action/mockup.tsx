import { createRoot } from 'react-dom/client';
import type { ReactNode } from 'react';
import { Badge, Button, CARD, Notice, type NoticeTone } from '../../../../src';
import './mockup.css';

type Alt = 'today' | 'a' | 'b' | 'c' | 'd';
const NAME: Record<Alt, string> = {
  today: 'Today',
  a: 'A: Words in the accent colour',
  b: 'B: Light button, dark words',
  c: 'C: Button in the colour of the message',
  d: 'D: Every secondary button stronger',
};
const ALL = Object.keys(NAME) as Alt[];

const SAMPLE: Record<NoticeTone, readonly [string, string, string]> = {
  warning: ['The calendar has not been synced since Monday.', 'Sync now', 'See details'],
  info: ['A new version is ready. It starts with the next visit.', 'Load it now', 'What is new'],
  danger: ['The room was not booked. It is taken at that time.', 'Pick a time', 'See the room'],
  success: ['The calendar is connected to calendar.example.', 'Open it', 'Share it'],
};
const TONES = Object.keys(SAMPLE) as NoticeTone[];

function One({ tone, two = false }: { readonly tone: NoticeTone; readonly two?: boolean }) {
  const [text, first, second] = SAMPLE[tone];
  return (
    <Notice
      tone={tone}
      action={
        <>
          <Button size="sm">{first}</Button>
          {two && <Button size="sm">{second}</Button>}
        </>
      }
    >
      {text}
    </Notice>
  );
}

const Caption = ({ children }: { readonly children: ReactNode }) => (
  <p className="mb-1.5 mt-5 text-sm font-semibold text-fg first:mt-0">{children}</p>
);

/** One theme on its own ground; `dark` is a class, so both stand on one picture. */
const Theme = ({ dark, children }: { readonly dark?: boolean; readonly children: ReactNode }) => (
  <div className={`bg-bg p-4 text-fg ${dark ? 'dark' : ''}`}>{children}</div>
);

/** What the phone shows: today and the four alternatives, one below the other. */
const Overview = ({ tone }: { readonly tone: NoticeTone }) =>
  [false, true].map((dark) => (
    <Theme key={String(dark)} dark={dark}>
      {ALL.map((alt) => (
        <div key={alt} className={`alt-${alt} mt-4 first:mt-0`}>
          <Caption>{NAME[alt]}</Caption>
          <One tone={tone} />
        </div>
      ))}
    </Theme>
  ));

/** Today at the left, the alternative at the right, every tone. */
const Beside = ({ alt }: { readonly alt: Alt }) =>
  [false, true].map((dark) => (
    <Theme key={String(dark)} dark={dark}>
      <div className="grid grid-cols-2 gap-6">
        {(['today', alt] as const).map((which) => (
          <div key={which} className={`alt-${which}`}>
            <Caption>{NAME[which]}</Caption>
            {TONES.map((tone) => (
              <One key={tone} tone={tone} />
            ))}
            <Caption>Two actions</Caption>
            <One tone="warning" two />
            <Caption>Available, not available, running</Caption>
            <Notice
              tone="warning"
              action={
                <>
                  <span>
                    <Button size="sm">Sync now</Button>
                  </span>
                  <span>
                    <Button size="sm" disabled>
                      Sync now
                    </Button>
                  </span>
                  <span>
                    <Button size="sm" busy>
                      Sync now
                    </Button>
                  </span>
                </>
              }
            >
              Not synced.
            </Notice>
          </div>
        ))}
      </div>
    </Theme>
  ));

/** The narrow phone. */
const Phone = ({ alt }: { readonly alt: Alt }) =>
  [false, true].map((dark) => (
    <Theme key={String(dark)} dark={dark}>
      <div className={`alt-${alt}`}>
        <Caption>{NAME[alt].split(':')[0]}</Caption>
        <One tone="warning" />
        <One tone="danger" two />
      </div>
    </Theme>
  ));

/** The phone pictures beside each other: a frame each, so each has a phone's width. */
const Phones = () => (
  <div className="flex">
    {ALL.map((which) => (
      <iframe key={which} title={which} src={`?view=phone&alt=${which}`} className="h-[588px] w-[320px] border-0" />
    ))}
  </div>
);

/** A page, because a button is judged beside the others on it. */
const Page = ({ own }: { readonly own: boolean }) => (
  <div className={`grid grid-cols-2 bg-bg ${own ? 'own-accent' : ''}`}>
    {ALL.flatMap((alt) =>
      [false, true].map((dark) => (
        <Theme key={alt + String(dark)} dark={dark}>
          <div className={`alt-${alt} ${own ? 'own-accent' : ''}`}>
            <Caption>{NAME[alt]}</Caption>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Calendars</h2>
              <Button variant="primary">New calendar</Button>
            </div>
            <One tone="warning" />
            <div className={`${CARD} flex items-center justify-between gap-3 p-4`}>
              <span className="flex items-center gap-2 text-sm font-semibold">
                Choir <Badge tone="warning">Behind</Badge>
              </span>
              <span className="flex gap-2">
                <Button size="sm">Rename</Button>
                <Button size="sm" disabled>
                  Share
                </Button>
              </span>
            </div>
          </div>
        </Theme>
      )),
    )}
  </div>
);

const query = new URLSearchParams(location.search);
const alt = (query.get('alt') ?? 'a') as Alt;
const VIEW: Record<string, ReactNode> = {
  overview: <Overview tone={(query.get('tone') ?? 'warning') as NoticeTone} />,
  beside: <Beside alt={alt} />,
  phone: <Phone alt={alt} />,
  phones: <Phones />,
  page: <Page own={false} />,
  accent: <Page own />,
};
createRoot(document.getElementById('mockup') as HTMLElement).render(VIEW[query.get('view') ?? 'overview']);
