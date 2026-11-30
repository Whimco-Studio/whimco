import type { Metadata } from 'next';
import { PostPage, postMetadata } from '../../postPage';

// The permalink as Discordbot is served it: the same page, with the
// og:video and twitter player tags that make a clip play inline in
// Discord (and vanish everywhere else, which is why only Discord gets
// it). middleware.ts rewrites Discordbot here; the URL it sees is still
// the permalink. Cached like the permalink.
export const revalidate = 300;

// No pages are built ahead of time; each one is rendered on its first
// request and then served from the cache. Without this, Next 14 treats
// the dynamic segment as render-every-request.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const meta = await postMetadata(params.id, true);
  // Never a search result in its own right; the canonical already points
  // at the permalink.
  return { ...meta, robots: { index: false, follow: true } };
}

export default function Page({ params }: { params: { id: string } }) {
  return <PostPage id={params.id} />;
}
