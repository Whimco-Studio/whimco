import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { display, mono } from '../../fonts';
import GlassNav from '../../components/GlassNav';
import PostPermalink from '../PostPermalink';
import {
  CATEGORY_LABELS, SITE_ORIGIN, cleanCaption, fetchShowcaseItem, isIndexablePost,
  playableVideo, postPath, postVideoPath, twimgVideoSize,
} from '../constants';
import MoreFromNetwork from '../MoreFromNetwork';
import MoreLikeThis from '../MoreLikeThis';

/** Width and height of a JPEG or PNG, from its header alone.

    Only ever asked about a clip's poster frame, which is a still cut
    from the clip and so carries the clip's dimensions. Discord sizes the
    embed player from og:video:width/height, and Spotlight's videos are
    square or vertical about as often as they are wide, so assuming 16:9
    would put black bars around most of them.

    A ranged read: the answer is in the first few hundred bytes and the
    file behind it can be tens of megabytes. */
async function probeImageSize(
  url: string,
): Promise<{ width: number; height: number } | null> {
  try {
    const res = await fetch(url, {
      headers: { Range: 'bytes=0-65535' },
      signal: AbortSignal.timeout(4000),
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    const b = Buffer.from(await res.arrayBuffer());

    if (b.length > 24 && b.toString('ascii', 1, 4) === 'PNG') {
      return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
    }

    if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) {
      let i = 2;
      while (i + 9 < b.length) {
        if (b[i] !== 0xff) { i += 1; continue; }
        const marker = b[i + 1];
        // SOF0-SOF15 carry the frame size. C4, C8 and CC share the range
        // and do not (Huffman table, JPEG extension, arithmetic table).
        if (marker >= 0xc0 && marker <= 0xcf
            && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
          return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) };
        }
        i += 2 + b.readUInt16BE(i + 2);
      }
    }
    return null;
  } catch {
    return null;
  }
}

/** The permalink's metadata. `wantsVideo` is true only on the /embed
    variant, which middleware.ts serves to Discordbot in place of the
    permalink. The choice used to read the user agent here, and that one
    headers() call made every permalink render on every request, so the
    five-minute cache never served a single crawler or visitor. */
export async function postMetadata(id: string, wantsVideo: boolean): Promise<Metadata> {
  const item = await fetchShowcaseItem(id); // deduped with the page fetch
  if (!item) {
    return { title: 'Creation not found | Spotlight by Whimco', robots: { index: false } };
  }

  const label = item.category ? (CATEGORY_LABELS[item.category] ?? item.category) : '';
  const title = label
    ? `Roblox ${label} by ${item.author_name} | Spotlight`
    : `Roblox creation by ${item.author_name} | Spotlight`;
  const caption = cleanCaption(item.content || '');
  const description = caption
    || `Shared by ${item.author_name} and broadcast across the Spotlight network.`;

  const base = {
    title: `${title} by Whimco`,
    description,
    alternates: { canonical: postPath(item.id) },
    // A lone image with no words is still a public page, just not a
    // search result; see isIndexablePost.
    ...(isIndexablePost(item) ? {} : { robots: { index: false, follow: true } }),
    // video.twimg.com 403s any request carrying a foreign Referer, so this
    // page must send none for inline X video playback to work, the same as
    // the showcase, the gallery and the feed.
    referrer: 'no-referrer' as const,
    // No openGraph.images key anywhere below. The sibling
    // opengraph-image.tsx supplies it, and naming one here would win over
    // the generated card and put the Spotlight logo in every unfurl
    // instead of the creation.
  };

  // Only Discord is offered the video, and the reason is that the tags
  // which make a clip play there make it disappear everywhere else.
  //
  // Discourse decides a link is a video from og:type alone
  // (AllowlistedGenericOnebox#is_video? wants /^video[\/.]/ plus an mp4),
  // and then renders a video onebox as onebox-placeholder-container, the
  // grey "External Media" box, because the file is on a host it has not
  // allowlisted and cannot rehost. So the Roblox DevForum went from a
  // full card with the artwork to an empty rectangle. Discord needs the
  // opposite: it types the embed from og:type, and an article embed has
  // nowhere to put a player.
  //
  // One tag, two incompatible right answers, so it is answered per
  // crawler. Nothing a person sees changes, the permalink still plays
  // the clip in the page itself, and a user agent we do not recognise
  // gets the card everything had before, which is the half that is
  // never wrong.
  const video = playableVideo(item);
  if (video && wantsVideo) {
    // Both blocks, og:video and the twitter player, because the two
    // sites whose clips demonstrably play inline in Discord (vxtwitter
    // and Streamable) each ship both and neither leans on og:video by
    // itself.
    const size = twimgVideoSize(video.url)
      ?? (video.thumbnail ? await probeImageSize(video.thumbnail) : null)
      ?? { width: 1280, height: 720 };
    const stream = `${SITE_ORIGIN}${postVideoPath(item.id)}`;

    return {
      ...base,
      openGraph: {
        title,
        description,
        type: 'video.other',
        // Named here because this answer is served from the /embed route,
        // which has no opengraph-image of its own: point at the
        // permalink's generated card so Discord still shows the creation.
        images: [{
          url: `${SITE_ORIGIN}${postPath(item.id)}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: 'Spotlight creation preview',
        }],
        // The bare string first, then the descriptor. Next writes a
        // descriptor out as og:video:url and never as plain og:video,
        // and og:video is the tag every scraper is certain to read; a
        // string entry is the only way to get it. The two carry the
        // same URL, which is what the OG spec says og:video:url means.
        videos: [
          stream,
          {
            url: stream,
            secureUrl: stream,
            type: 'video/mp4',
            width: size.width,
            height: size.height,
          },
        ],
      },
      twitter: {
        card: 'player',
        title,
        description,
        // The player is this page, which does play the clip. Discord
        // will not frame a provider it has not whitelisted and falls
        // through to the stream, which is the whole point of naming both.
        players: [{
          playerUrl: `${SITE_ORIGIN}${postPath(item.id)}`,
          streamUrl: stream,
          width: size.width,
          height: size.height,
        }],
      },
    };
  }

  return {
    ...base,
    openGraph: { title, description, type: 'article' },
    twitter: { card: 'summary_large_image' },
  };
}

export async function PostPage({ id }: { id: string }) {
  const item = await fetchShowcaseItem(id);
  // Unknown, hidden, author-removed and banned all arrive here as null,
  // which is the backend refusing to say which. Rendering anything other
  // than a plain 404 would say it for them.
  if (!item) notFound();

  return (
    <div
      className={`${display.variable} ${mono.variable}`}
      style={{ background: '#0a0a0f', minHeight: '100vh' }}
    >
      <GlassNav />
      <PostPermalink item={item} />
      <MoreLikeThis id={item.id} />
      <MoreFromNetwork currentId={item.id} />
    </div>
  );
}
