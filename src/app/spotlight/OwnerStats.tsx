'use client';

import { useEffect, useState } from 'react';
import { STATS_URL } from './constants';
import type { Likes } from './useLikes';

type Stats = {
  show: boolean;
  /** True when a member of staff is looking at somebody else's page. */
  preview: boolean;
  weeks: number;
  posts: number;
  posts_ever: number;
  servers: number;
  hearts: number;
  hearters: number;
  views: number[];
  presses: number[];
  pressers: number;
  press_servers: number;
  sources: { label: string; count: number }[];
};

const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const n = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? '' : 's'}`;
const people = (count: number) =>
  count === 1 ? '1 person' : `${count} people`;

/** The one sentence a creator reads first: the best true thing we have,
    with the part worth noticing picked out. Presses lead because a press
    is somebody trying to reach them; servers reached comes last because
    it is the only figure that is never zero and says the least. */
function headline(s: Stats): [string, string, string] {
  const views = sum(s.views);
  const presses = sum(s.presses);
  if (presses > 0) {
    const who = s.pressers > 0 ? people(s.pressers) : n(presses, 'press');
    return ['', who, ` pressed your Creator button, across ${n(s.press_servers, 'server')}.`];
  }
  if (s.posts > 0 && s.hearts > 0) {
    return ['Your work went to ', n(s.servers, 'server'), ` and picked up ${n(s.hearts, 'heart')}.`];
  }
  if (s.posts > 0) {
    return ['Your work went to ', n(s.servers, 'server'), '. No one has opened your page yet.'];
  }
  if (views > 0) {
    return ['Your page was opened ', n(views, 'time'), ', without a new post.'];
  }
  return ['Post in a Spotlight channel and what happens next shows here.', '', ''];
}

function Spark({ values }: { values: number[] }) {
  const max = Math.max(1, ...values);
  return (
    <div className="os-spark" title={`By week: ${values.join(', ')}`} aria-hidden>
      {values.map((v, i) => (
        <i
          key={i}
          className={v ? '' : 'none'}
          style={{ height: v ? Math.max(4, Math.round((v / max) * 26)) : 2 }}
        />
      ))}
    </div>
  );
}

function Stat({
  label, value, detail, heart, children,
}: {
  label: string; value: number; detail: string; heart?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className={`os-stat${value === 0 ? ' zero' : ''}${heart ? ' heart' : ''}`}>
      <div className="os-k">{label}</div>
      <div className="os-n">{value}</div>
      <div className="os-d">{detail}</div>
      {children}
    </div>
  );
}

/** A creator's own last four weeks, on their own page, for their eyes.

    Scoped by the server, like RemovedDrawer: /api/showcase/stats answers
    {show: false} to everyone who may not see the numbers, so this mounts
    on every portfolio and draws nothing unless told to. Nothing here is
    in the public payload. */
export default function OwnerStats({
  username, likes,
}: { username: string; likes: Likes }) {
  const [stats, setStats] = useState<Stats | null>(null);

  // Waits for /me, for the reason RemovedDrawer does.
  useEffect(() => {
    if (!likes.ready || !likes.signedIn) return;
    let gone = false;
    const params = new URLSearchParams({ author: username });
    fetch(`${STATS_URL}?${params}`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (!gone && d?.show) setStats(d); })
      .catch(() => {
        // Nothing to show beats an error on a page that is otherwise fine.
      });
    return () => { gone = true; };
  }, [likes.ready, likes.signedIn, username]);

  if (!stats) return null;

  const views = sum(stats.views);
  const presses = sum(stats.presses);
  const [before, strong, after] = headline(stats);

  return (
    <section className="os" aria-label="Your last four weeks">
      <div className="os-top">
        <span className="os-eyebrow">Your last {stats.weeks} weeks</span>
        <span className="os-only">
          {stats.preview ? 'Staff preview. The creator would see this.' : 'Only you can see this'}
        </span>
      </div>
      <p className="os-say">{before}{strong && <b>{strong}</b>}{after}</p>
      <div className="os-grid">
        <Stat
          label="Servers reached"
          value={stats.servers}
          detail={stats.posts ? `${n(stats.posts, 'post')} sent out` : 'no new posts'}
        />
        <Stat
          label="Hearts"
          value={stats.hearts}
          detail={stats.hearts ? `from ${people(stats.hearters)}` : 'none yet'}
          heart
        />
        <Stat label="Page visits" value={views} detail={views ? 'by other people' : 'none yet'}>
          <Spark values={stats.views} />
        </Stat>
        <Stat
          label="Creator button"
          value={presses}
          detail={presses
            ? (stats.pressers ? `by ${people(stats.pressers)}` : 'presses')
            : 'no presses yet'}
        >
          <Spark values={stats.presses} />
        </Stat>
      </div>
      {stats.sources.length > 0 && (
        <div className="os-from">
          Visits came from
          {stats.sources.map((s) => (
            <span className="os-pill" key={s.label}>{s.label} · {s.count}</span>
          ))}
        </div>
      )}
      <style jsx global>{`
        .os {
          margin: 0 0 1.5rem;
          border: 1px solid color-mix(in srgb, var(--beam) 26%, transparent);
          background: linear-gradient(180deg, var(--beam-dim), transparent 70%), var(--panel);
          border-radius: 14px;
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 18px;
        }
        .os-top {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          align-items: baseline;
          gap: 8px;
        }
        .os-eyebrow, .os-only, .os-k, .os-pill {
          font-family: var(--font-mono), monospace;
        }
        .os-eyebrow {
          font-size: 11px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--beam);
        }
        .os-only { font-size: 11px; color: var(--stext-dim); }
        .os-say {
          font-family: var(--font-display), 'Inter', sans-serif;
          font-weight: 500;
          font-size: 22px;
          line-height: 1.25;
          margin: 0;
          max-width: 30ch;
          text-wrap: balance;
          color: var(--stext);
        }
        .os-say b { color: var(--beam); font-weight: 700; }
        .os-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 10px;
        }
        @media (max-width: 760px) {
          .os-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        .os-stat {
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid var(--edge);
          border-radius: 12px;
          padding: 14px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          min-width: 0;
        }
        .os-k {
          font-size: 11px;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: var(--stext-dim);
        }
        .os-n {
          font-family: var(--font-display), 'Inter', sans-serif;
          font-weight: 700;
          font-size: 34px;
          line-height: 1;
          font-variant-numeric: tabular-nums;
          color: var(--stext);
        }
        .os-stat.heart .os-n { color: var(--heart); }
        .os-stat.zero .os-n { color: rgba(255, 255, 255, 0.28); }
        .os-d { font-size: 12.5px; color: var(--stext-dim); }
        .os-spark {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 4px;
          align-items: end;
          height: 26px;
          margin-top: 2px;
        }
        .os-spark i {
          display: block;
          border-radius: 3px 3px 0 0;
          background: var(--beam);
        }
        .os-spark i.none { background: rgba(255, 255, 255, 0.12); }
        .os-from {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: var(--stext-dim);
        }
        .os-pill {
          font-size: 12px;
          padding: 3px 10px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid var(--edge);
          color: var(--stext);
        }
      `}</style>
    </section>
  );
}
