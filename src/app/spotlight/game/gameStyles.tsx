'use client';

/* Header chrome for the game gallery.

   Only the header. The grid below it is GalleryGrid rendering under the
   shared .showcase rules, unchanged, because a game's gallery and a
   creator's gallery are the same object with a different subject and
   ought to be pixel-identical. Anything this file restyled below the
   tabs would be the two pages drifting apart. */
export default function GameStyles() {
  return (
    <style jsx global>{`
      .gamehead {
        --beam: #ffd98a;
        --edge: rgba(255, 255, 255, 0.07);
        --panel: #14141d;
        --stext: #f4f5fa;
        --stext-dim: #9ba0b4;
        --blurple: #5865f2;
        --live: #3ba55d;
        position: relative;
        font-family: 'Inter', -apple-system, sans-serif;
        color: var(--stext);
      }

      /* Loud on purpose. A page this close to finished gets screenshotted,
         and a screenshot has to carry its own disclaimer. */
      .gamehead .mock-ribbon {
        background: repeating-linear-gradient(
          135deg, rgba(255, 217, 138, 0.16) 0 12px, rgba(255, 217, 138, 0.07) 12px 24px
        );
        border-bottom: 1px solid rgba(255, 217, 138, 0.3);
        color: var(--beam);
        font-family: var(--font-mono), monospace;
        font-size: 0.68rem;
        line-height: 1.6;
        letter-spacing: 0.04em;
        text-align: center;
        padding: 0.55rem 1.25rem;
      }
      .gamehead .mock-ribbon b { color: #fff2d4; letter-spacing: 0.16em; }

      .gamehead .gh-band { position: relative; overflow: hidden; }
      .gamehead .gh-bg {
        position: absolute;
        inset: -10% -2%;
        background-size: cover;
        background-position: center 32%;
        opacity: 0.2;
        filter: saturate(0.75) blur(1px);
      }
      .gamehead .gh-bg::after {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(
          180deg, rgba(10, 10, 15, 0.5) 0%, rgba(10, 10, 15, 0.82) 55%, #0a0a0f 100%
        );
      }
      .gamehead .gh-wrap {
        position: relative;
        max-width: 1240px;
        margin: 0 auto;
        padding: 6.5rem 2rem 0;
      }
      .gamehead .gh-row {
        display: flex;
        gap: 1.4rem;
        align-items: center;
        padding-bottom: 2rem;
      }
      .gamehead .gh-icon {
        width: 104px;
        height: 104px;
        border-radius: 20px;
        border: 1px solid var(--edge);
        box-shadow: 0 16px 44px rgba(0, 0, 0, 0.6);
        flex-shrink: 0;
        background: var(--panel);
      }
      .gamehead .gh-titles { min-width: 0; flex: 1; }
      .gamehead .gh-name {
        font-family: var(--font-display), 'Inter', sans-serif;
        font-size: clamp(1.8rem, 3.6vw, 2.6rem);
        font-weight: 800;
        letter-spacing: -0.02em;
        line-height: 1.08;
        margin: 0 0 0.4rem;
      }
      .gamehead .gh-by {
        color: var(--stext-dim);
        font-size: 0.92rem;
        margin: 0 0 0.7rem;
      }
      .gamehead .gh-by a {
        color: var(--stext);
        text-decoration: none;
        border-bottom: 1px solid var(--edge);
      }
      .gamehead .gh-by a:hover { color: var(--beam); border-bottom-color: var(--beam); }

      /* One quiet line. The numbers belong on a game page, but a portfolio
         is judged on the work, so they get typography that reads as a
         caption rather than a scoreboard. */
      .gamehead .gh-facts {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.55rem 0.9rem;
        font-family: var(--font-mono), monospace;
        font-size: 0.72rem;
        color: var(--stext-dim);
        margin: 0;
      }
      .gamehead .gh-facts b { color: var(--stext); font-weight: 500; }
      .gamehead .gh-sep { opacity: 0.4; }
      .gamehead .gh-live { color: var(--live); display: inline-flex; align-items: center; gap: 0.45em; }
      .gamehead .gh-live b { color: var(--live); }
      .gamehead .gh-dot {
        width: 6px; height: 6px; border-radius: 50%;
        background: var(--live); box-shadow: 0 0 7px var(--live);
        animation: ghPulse 2.4s ease-in-out infinite;
      }
      @keyframes ghPulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
      @media (prefers-reduced-motion: reduce) { .gamehead .gh-dot { animation: none; } }

      .gamehead .gh-actions { display: flex; gap: 0.6rem; flex-shrink: 0; }
      .gamehead .gh-play {
        background: var(--blurple);
        color: #fff;
        font-weight: 700;
        font-size: 0.88rem;
        border-radius: 11px;
        padding: 0.75rem 1.4rem;
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        gap: 0.45em;
        transition: transform 0.12s ease, filter 0.12s ease;
      }
      .gamehead .gh-play:hover { filter: brightness(1.12); transform: translateY(-1px); }
      .gamehead .gh-ghost {
        background: transparent;
        color: var(--stext-dim);
        border: 1px solid var(--edge);
        border-radius: 11px;
        padding: 0.75rem 1.05rem;
        font-size: 0.88rem;
        font-family: inherit;
        cursor: pointer;
        transition: color 0.12s ease, border-color 0.12s ease;
      }
      .gamehead .gh-ghost:hover { color: var(--stext); border-color: var(--beam); }

      /* ------------------------------ tabs --------------------- */
      .gamehead .gh-tabs {
        position: relative;
        display: flex;
        gap: 1.6rem;
        overflow-x: auto;
        border-bottom: 1px solid var(--edge);
        max-width: 1240px;
        margin: 0 auto;
        padding: 0 2rem;
        scrollbar-width: none;
      }
      .gamehead .gh-tabs::-webkit-scrollbar { display: none; }
      .gamehead .gh-tab {
        background: none;
        border: none;
        border-bottom: 2px solid transparent;
        color: var(--stext-dim);
        font-family: var(--font-mono), monospace;
        font-size: 0.72rem;
        letter-spacing: 0.14em;
        padding: 0 0 0.85rem;
        margin-bottom: -1px;
        cursor: pointer;
        white-space: nowrap;
        transition: color 0.14s ease, border-color 0.14s ease;
      }
      .gamehead .gh-tab:hover { color: var(--stext); }
      .gamehead .gh-tab-on { color: var(--beam); border-bottom-color: var(--beam); }
      .gamehead .gh-tab .n { opacity: 0.5; margin-left: 0.45em; }


      .gamehead .gh-source {
        font-family: var(--font-mono), monospace;
        font-size: 0.7rem;
        color: var(--stext-dim);
        margin: 0.55rem 0 0;
      }
      .gamehead .gh-chan {
        color: var(--beam);
        background: rgba(255, 217, 138, 0.09);
        border: 1px solid rgba(255, 217, 138, 0.18);
        border-radius: 5px;
        padding: 0.1rem 0.4rem;
        margin-right: 0.15rem;
      }

      .gamehead .gh-team {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.45rem;
        margin: 1rem 0 0;
        padding-left: 0.9rem;
      }
      .gamehead .gh-team-l {
        font-family: var(--font-mono), monospace;
        font-size: 0.62rem;
        letter-spacing: 0.18em;
        color: var(--beam);
        margin-right: 0.3rem;
      }
      .gamehead .gh-team-m {
        font-family: var(--font-mono), monospace;
        font-size: 0.7rem;
        color: var(--stext-dim);
        text-decoration: none;
        background: var(--panel);
        border: 1px solid var(--edge);
        border-radius: 999px;
        padding: 0.25rem 0.65rem;
        transition: color 0.14s ease, border-color 0.14s ease;
      }
      .gamehead .gh-team-m:hover { color: var(--beam); border-color: var(--beam); }

      .gamehead .gh-note {
        max-width: 1240px;
        margin: 1.6rem auto 0;
        padding: 0 2rem;
        font-size: 0.78rem;
        line-height: 1.65;
        color: var(--stext-dim);
      }
      .gamehead .gh-note span {
        display: block;
        max-width: 64ch;
        border-left: 2px solid rgba(255, 217, 138, 0.2);
        padding-left: 0.9rem;
      }

      @media (max-width: 820px) {
        .gamehead .gh-wrap { padding: 5rem 1.25rem 0; }
        .gamehead .gh-tabs, .gamehead .gh-note { padding-left: 1.25rem; padding-right: 1.25rem; }
        .gamehead .gh-row { flex-wrap: wrap; gap: 1rem; }
        .gamehead .gh-icon { width: 76px; height: 76px; border-radius: 16px; }
        .gamehead .gh-actions { width: 100%; }
      }
    `}</style>
  );
}
