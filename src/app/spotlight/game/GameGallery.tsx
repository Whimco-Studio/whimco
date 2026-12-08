'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import ShowcaseStyles from '../styles';
import { CATEGORY_LABELS } from '../constants';
import GameStyles from './gameStyles';
import type { GamePreview, PreviewShot } from './previews';

const nf = new Intl.NumberFormat('en-US');
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 });

/** Copies this page's URL. Same behaviour as the creation share button,
    for the same reason: the OS share sheet is absent on desktop and
    resolves identically whether it was sent or dismissed, so a button
    using it cannot honestly report what it did. */
function ShareGame() {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const copy = async () => {
    if (timer.current) clearTimeout(timer.current);
    try {
      if (!navigator.clipboard) throw new Error('no clipboard');
      await navigator.clipboard.writeText(window.location.href);
      setState('copied');
    } catch {
      setState('failed');
    }
    timer.current = setTimeout(() => setState('idle'), 2000);
  };

  return (
    <button type="button" className="gh-ghost" onClick={copy} aria-live="polite">
      {state === 'copied' ? 'Copied ✓' : state === 'failed' ? 'Copy failed' : 'Share'}
    </button>
  );
}

/** The supplied shots, not network posts, so no hearts, permalinks or
    author links: those would point at records that do not exist. A click
    opens the full image. */
function ShotGrid({ slug, shots, onOpen }: {
  slug: string; shots: PreviewShot[]; onOpen: (s: PreviewShot) => void;
}) {
  if (!shots.length) return <p className="gp-empty">Shots coming soon.</p>;
  return (
    <div className="gp-grid">
      {shots.map((s) => (
        <button key={s.file} type="button" className="gp-tile" onClick={() => onOpen(s)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/spotlight/game/${slug}/${s.file}`}
            alt={s.caption ?? ''}
            width={s.w}
            height={s.h}
            loading="lazy"
          />
          {s.caption && <span className="gp-cap">{s.caption}</span>}
        </button>
      ))}
    </div>
  );
}

export default function GameGallery({ game }: { game: GamePreview }) {
  const [lane, setLane] = useState<string>('all');
  const [open, setOpen] = useState<PreviewShot | null>(null);
  const shots = game.shots;

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const s of shots) c[s.category] = (c[s.category] ?? 0) + 1;
    return c;
  }, [shots]);

  const shown = useMemo(
    () => (lane === 'all' ? shots : shots.filter((s) => s.category === lane)),
    [shots, lane],
  );

  const tabs = [
    { key: 'all', label: 'All', n: shots.length },
    ...Object.keys(counts).map((k) => ({ key: k, label: CATEGORY_LABELS[k] ?? k, n: counts[k] })),
  ];

  return (
    <>
      <ShowcaseStyles />
      <GameStyles />
      <style>{`
        .gp-grid { columns: 3 300px; column-gap: 14px; max-width: 1200px; margin: 0 auto; padding: 1.5rem 1.25rem 4rem; }
        .gp-tile { display: block; width: 100%; margin: 0 0 14px; padding: 0; border: 1px solid rgba(255,255,255,0.07);
          border-radius: 12px; overflow: hidden; background: #14141d; cursor: zoom-in; break-inside: avoid; position: relative; }
        .gp-tile img { display: block; width: 100%; height: auto; transition: transform 0.25s ease; }
        .gp-tile:hover img { transform: scale(1.02); }
        .gp-tile:hover { border-color: rgba(255,217,138,0.45); }
        .gp-cap { position: absolute; left: 0; right: 0; bottom: 0; padding: 1.4rem 0.8rem 0.6rem; text-align: left;
          font: 500 0.8rem var(--font-mono, monospace); color: #f4f5fa; background: linear-gradient(transparent, rgba(10,10,15,0.85)); }
        .gp-empty { text-align: center; color: #9ba0b4; font-family: var(--font-mono, monospace); padding: 4rem 1rem; }
        .gp-box { position: fixed; inset: 0; z-index: 60; background: rgba(5,5,9,0.92); display: flex; align-items: center;
          justify-content: center; padding: 2rem; cursor: zoom-out; }
        .gp-box img { max-width: 100%; max-height: 100%; border-radius: 10px; }
      `}</style>

      <div className="gamehead">
        <div className="mock-ribbon">
          <b>PREVIEW</b>
          {' · '}
          what {game.name}&apos;s page on Spotlight could look like
        </div>

        <div className="gh-band">
          <div className="gh-bg" style={{ backgroundImage: `url(${game.hero})` }} />
          <div className="gh-wrap">
            <div className="gh-row">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="gh-icon" src={game.icon} alt="" />
              <div className="gh-titles">
                <h1 className="gh-name">{game.name}</h1>
                <p className="gh-by">
                  by <a href={`https://www.roblox.com/groups/${game.studioId}`}>{game.studio}</a>
                  {' · '}{game.genre}
                </p>
                <p className="gh-facts">
                  <span><b>{compact.format(game.visits)}</b> visits</span>
                  <span className="gh-sep">/</span>
                  <span><b>{nf.format(game.favorites)}</b> favourites</span>
                  <span className="gh-sep">/</span>
                  <span><b>{game.likeRatio}%</b> liked</span>
                </p>
                <p className="gh-source">
                  fed by{' '}
                  {game.sourceChannels.map((c, i) => (
                    <React.Fragment key={c}>
                      {i > 0 && ' '}
                      <span className="gh-chan">{c}</span>
                    </React.Fragment>
                  ))}
                  {' '}in the game&apos;s Discord
                </p>
              </div>
              <div className="gh-actions">
                <a className="gh-play" href={`https://www.roblox.com/games/${game.placeId}`}>
                  Play ↗
                </a>
                <ShareGame />
              </div>
            </div>
          </div>

          {shots.length > 0 && (
            <div className="gh-tabs">
              {tabs.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  className={`gh-tab ${lane === t.key ? 'gh-tab-on' : ''}`}
                  onClick={() => setLane(t.key)}
                  aria-pressed={lane === t.key}
                >
                  {t.label.toUpperCase()}
                  <span className="n">{t.n}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <ShotGrid slug={game.slug} shots={shown} onOpen={setOpen} />

      {open && (
        <div className="gp-box" role="dialog" aria-modal="true" onClick={() => setOpen(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/spotlight/game/${game.slug}/${open.file}`} alt={open.caption ?? ''} />
        </div>
      )}
    </>
  );
}
