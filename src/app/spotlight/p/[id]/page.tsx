import type { Metadata } from 'next';
import { PostPage, postMetadata } from '../postPage';

// Cached for five minutes for everyone. Nothing in this route may read
// headers(), cookies() or searchParams: any one of them turns the cache
// off and every crawler visit becomes a full server render (Vercel
// function time). Discord's video card lives at ./embed instead, chosen
// in middleware.ts.
export const revalidate = 300;

// No pages are built ahead of time; each one is rendered on its first
// request and then served from the cache. Without this, Next 14 treats
// the dynamic segment as render-every-request.
export function generateStaticParams() {
  return [];
}

export function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  return postMetadata(params.id, false);
}

export default function Page({ params }: { params: { id: string } }) {
  return <PostPage id={params.id} />;
}
