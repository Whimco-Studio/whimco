/** Where a reader of a portfolio page came from, and the view beacon.

    The click table on the Spotlight side only sees presses on links we
    own, so it only ever counts the readers a broadcast sent. The beacon
    counts everyone: one POST per visit with the creator, the source
    server and campaign if the Spotlight hop tagged the URL, and the
    referrer. The
    server keeps the referrer's host and nothing else, and stores no IP,
    cookie or agent, same as the click table.

    The arrival is also remembered for the tab, because a signed-out
    "Ask for an introduction" goes out through Discord sign-in and comes
    back with discord.com as the referrer. The ask reports the referrer
    of the visit that started it, not the bounce.

    The POST waits for the first sign of a person: a scroll, a tap, a
    pointer move or a key. A browser that declares itself automated
    (navigator.webdriver) never sends it. Since 2026-11-24, because a
    proxy botnet running current Chrome loaded one portfolio per visit
    from 107 countries and every load counted as a view (Spotlight's
    "none" views went from about 80 to about 400 a day). A reader who
    lands and leaves without touching the page is no longer counted. */
import { VIEW_URL } from './constants';

export type Arrival = { referrer: string; source: string; campaign: string; at: number };

/** Which of our own links sent the reader: "portfolio" is the link under
    a broadcast, "welcome" the one-time DM after a first post. A creator's
    first look at their own page comes from that DM before they sign in,
    so without this it counts as a stranger. The server allowlists too. */
const CAMPAIGNS = new Set(['portfolio', 'welcome']);

const TTL_MS = 60 * 60 * 1000;
/** Hosts that mean "we sent you back here", not "you arrived". */
const BOUNCE_HOSTS = new Set(['discord.com', 'spotlight.whimco.com']);

const key = (creator: string) => `spotlight:arrival:${creator.toLowerCase()}`;

function hostOf(url: string): string {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; }
}

function stored(creator: string): Arrival | null {
  try {
    const raw = sessionStorage.getItem(key(creator));
    if (!raw) return null;
    const a = JSON.parse(raw) as Arrival;
    return Date.now() - a.at < TTL_MS ? a : null;
  } catch { return null; }
}

/** The arrival for this creator's page, as remembered for the tab. */
export function readArrival(creator: string): Arrival | null {
  return stored(creator);
}

/** Call once per page load. Records the arrival if this is a fresh
    visit, and sends the view beacon for it. A load whose referrer is a
    bounce back from sign-in, with an arrival already remembered, is the
    same visit and sends nothing. */
export function recordArrival(creator: string): Arrival {
  const referrer = typeof document !== 'undefined' ? document.referrer : '';
  const params = new URLSearchParams(window.location.search);
  const ours = params.get('utm_source') === 'spotlight';
  const source = ours ? (params.get('utm_content') ?? '').replace(/\D/g, '') : '';
  const tagged = (params.get('utm_campaign') ?? '').toLowerCase();
  // The bio link is short on purpose (?c=bio): it sits in a creator's
  // profile, where a utm string would look like tracking. The server
  // allowlists it too.
  const bio = params.get('c')?.toLowerCase() === 'bio';
  const campaign = ours && CAMPAIGNS.has(tagged) ? tagged : bio ? 'bio' : '';
  const previous = stored(creator);
  const host = hostOf(referrer);
  if (previous && (BOUNCE_HOSTS.has(host) || !host)) return previous;

  const arrival: Arrival = { referrer, source, campaign, at: Date.now() };
  try { sessionStorage.setItem(key(creator), JSON.stringify(arrival)); } catch { /* private mode */ }
  whenPersonActs(() => {
    try {
      fetch(VIEW_URL, {
        method: 'POST',
        credentials: 'include',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ creator, source, campaign, referrer }),
      }).catch(() => {});
    } catch { /* counting a view must never cost the page */ }
  });
  return arrival;
}

const HUMAN_EVENTS = ['pointermove', 'pointerdown', 'scroll', 'keydown', 'touchstart', 'wheel'] as const;

/** Run `send` once, on the first scroll, tap, pointer move or key, and
    never in a browser that says it is automated. */
function whenPersonActs(send: () => void): void {
  if (typeof window === 'undefined' || navigator.webdriver) return;
  let done = false;
  const fire = () => {
    if (done) return;
    done = true;
    HUMAN_EVENTS.forEach((e) => window.removeEventListener(e, fire, true));
    send();
  };
  HUMAN_EVENTS.forEach((e) => window.addEventListener(e, fire, { capture: true, passive: true }));
}
