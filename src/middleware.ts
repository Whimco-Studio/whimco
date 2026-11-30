import { NextRequest, NextResponse } from 'next/server';

/** Keeps the two Spotlight page templates cacheable.

    A permalink or portfolio that reads the user agent or the query string
    is rendered fresh on every request, and on Vercel that is billed
    function time for every crawler visit. So the two per-request choices
    are made here instead, and each one lands on a route of its own:

    - Discordbot on a permalink gets /spotlight/p/<id>/embed, the variant
      whose og:video tags make a clip play inline in Discord (see
      postMetadata). Discord's second fetcher, which poses as Firefox 92,
      gets the plain permalink, exactly as before.
    - A portfolio URL carrying ?layout=, ?accent= or ?feature= gets
      /spotlight/preview/<handle>, which renders the unsaved layout.

    Both are rewrites, so the address the visitor or crawler sees never
    changes. */
const PERMALINK = /^\/spotlight\/p\/([^/]+)\/?$/;
const PORTFOLIO = /^\/spotlight\/(@[^/]+|%40[^/]+)\/?$/i;
const PREVIEW_KEYS = ['layout', 'accent', 'feature'];

export function middleware(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;

  const post = PERMALINK.exec(pathname);
  if (post) {
    if (/discordbot/i.test(req.headers.get('user-agent') || '')) {
      const url = req.nextUrl.clone();
      url.pathname = `/spotlight/p/${post[1]}/embed`;
      return NextResponse.rewrite(url);
    }
    return NextResponse.next();
  }

  const portfolio = PORTFOLIO.exec(pathname);
  if (portfolio && PREVIEW_KEYS.some((k) => searchParams.get(k))) {
    const url = req.nextUrl.clone();
    url.pathname = `/spotlight/preview/${portfolio[1]}`;
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  // Only permalinks and portfolios; nothing else runs middleware. Plain
  // regex groups, because Next 14 compiled "/spotlight/p/:id" to a
  // pattern that never matched a real id.
  matcher: ['/spotlight/p/([^/]+)', '/spotlight/(@[^/]+)', '/spotlight/(%40[^/]+)'],
};
