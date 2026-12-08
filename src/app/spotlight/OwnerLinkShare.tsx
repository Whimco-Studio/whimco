'use client';

import { useEffect, useRef, useState } from 'react';
import { portfolioPath } from './constants';

/** The creator's own portfolio link, shown only to them on their own page.

    Search engines rank a page by who links to it, and the links worth
    having are ones a person put there on purpose. A creator's own bio
    (Discord, Roblox profile, DevForum) is the most natural of those, and
    it also sends hirers straight to their work. Nothing asked for it
    before, so almost no creator had done it (product-led-seo section 4).

    A plain line beside the controls the owner already uses, never a
    DM, a popup or a setting. Copy rather than share for the same reasons
    as ShareButton: one predictable outcome the label can confirm.

    The copied link carries ?c=bio. Discord sends no referrer, so a click
    from a bio otherwise lands as a typed URL and the bio's readers can't
    be told apart (arrival.ts). The page's canonical tag drops the query,
    so search engines still credit the clean URL. */
export default function OwnerLinkShare({ name }: { name: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const path = portfolioPath(name);
  const link = `${path}?c=bio`;

  const copy = async () => {
    if (timer.current) clearTimeout(timer.current);
    try {
      if (!navigator.clipboard) throw new Error('no clipboard');
      await navigator.clipboard.writeText(`${window.location.origin}${link}`);
      setState('copied');
    } catch {
      setState('failed');
    }
    timer.current = setTimeout(() => setState('idle'), 2000);
  };

  return (
    <aside className="pf-own-link" aria-label="Your portfolio link">
      <span className="pf-own-link-url">whimco.com{decodeURIComponent(link)}</span>
      <button
        type="button"
        className={`pf-own-link-copy ${state === 'copied' ? 'pf-own-link-done' : ''}`}
        onClick={copy}
        aria-live="polite"
      >
        {state === 'copied' ? 'Copied ✓' : state === 'failed' ? 'Copy failed' : 'Copy link'}
      </button>
      <span className="pf-own-link-note">
        Put it in your Discord or Roblox bio so hirers can find your work.
      </span>
    </aside>
  );
}
