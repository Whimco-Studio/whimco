import type { Metadata } from 'next';
import { PortfolioPage, portfolioMetadata, type PortfolioPreview } from '../../portfolioPage';

// A portfolio wearing a layout it has not saved, for screenshots.
// middleware.ts rewrites /spotlight/@name?layout=... here; the address bar
// keeps the portfolio URL. Rendered per request (it reads the query), which
// is fine: only people making screenshots ever land here. Always noindex.
type Props = { params: { username: string }; searchParams?: PortfolioPreview };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const meta = await portfolioMetadata(params.username, searchParams ?? {});
  return { ...meta, robots: { index: false, follow: true } };
}

export default function Page({ params, searchParams }: Props) {
  return <PortfolioPage username={params.username} preview={searchParams} />;
}
