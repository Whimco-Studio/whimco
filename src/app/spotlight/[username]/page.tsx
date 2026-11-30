import type { Metadata } from 'next';
import { PortfolioPage, portfolioMetadata } from '../portfolioPage';

// Cached for five minutes for everyone. Nothing in this route may read
// headers(), cookies() or searchParams: any one of them turns the cache
// off and every visit becomes a full server render (Vercel function
// time). Layout previews live at /spotlight/preview, chosen in
// middleware.ts.
export const revalidate = 300;

// No pages are built ahead of time; each one is rendered on its first
// request and then served from the cache. Without this, Next 14 treats
// the dynamic segment as render-every-request.
export function generateStaticParams() {
  return [];
}

export function generateMetadata({ params }: { params: { username: string } }): Promise<Metadata> {
  return portfolioMetadata(params.username);
}

export default function Page({ params }: { params: { username: string } }) {
  return <PortfolioPage username={params.username} />;
}
