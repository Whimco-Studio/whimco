import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Bricolage_Grotesque, JetBrains_Mono } from 'next/font/google';
import GlassNav from '../../../components/GlassNav';
import { PREVIEWS } from '../previews';
import GameGallery from '../GameGallery';

const display = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['500', '700', '800'],
  variable: '--font-display',
});
const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-mono',
});

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return Object.keys(PREVIEWS).map((slug) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const game = PREVIEWS[slug];
  return {
    title: game ? `${game.name} on Spotlight (preview) | Whimco` : 'Spotlight | Whimco',
    // A preview shared by hand with game owners: kept out of search and out
    // of the nav until game pages are a real route.
    robots: { index: false, follow: false },
  };
}

export default async function GamePreviewPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const game = PREVIEWS[slug];
  if (!game) notFound();
  return (
    <div
      className={`${display.variable} ${mono.variable}`}
      style={{ background: '#0a0a0f', minHeight: '100vh' }}
    >
      <GlassNav />
      <GameGallery game={game} />
    </div>
  );
}
