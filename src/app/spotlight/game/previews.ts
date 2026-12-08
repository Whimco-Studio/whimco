/* Game page previews: what a game's own page on Spotlight could look like,
   to show a game's community before the route exists for real (brain 432).

   One entry per game, keyed by the slug in /spotlight/game/<slug>. The
   header numbers are read by hand from games.roblox.com and dated, since
   the games endpoint refuses plain server fetches. The tiles are images
   the game's own team supplied, kept in public/spotlight/game/<slug>/,
   never other creators' network posts: on a page shared with game owners,
   someone else's work under a game's banner is a misattribution. */

export type PreviewShot = {
  /** File name under public/spotlight/game/<slug>/. */
  file: string;
  /** A CATEGORY_LABELS key, so the tabs use the network's own words. */
  category: string;
  caption?: string;
  w: number;
  h: number;
};

export type GamePreview = {
  slug: string;
  universeId: number;
  placeId: number;
  name: string;
  studio: string;
  /** Roblox group id, for the "by" link. */
  studioId: number;
  genre: string;
  icon: string;
  hero: string;
  visits: number;
  favorites: number;
  likeRatio: number;
  /** When the numbers above were read, shown on the page. */
  asOf: string;
  /** Channels in the game's Discord that would feed the page. */
  sourceChannels: string[];
  shots: PreviewShot[];
};

export const PREVIEWS: Record<string, GamePreview> = {
  'tied-together': {
    slug: 'tied-together',
    universeId: 6655970630,
    placeId: 108003034980758,
    name: '[🐤] Tied Together',
    studio: 'Whimco',
    studioId: 10169730,
    genre: 'Obby & Platformer',
    icon: 'https://tr.rbxcdn.com/180DAY-5074d87bc96f0ed02d92acc64f49f4bb/512/512/Image/Png/noFilter',
    hero: 'https://tr.rbxcdn.com/180DAY-125d3d2202e293f955c959c75a65217f/768/432/Image/Png/noFilter',
    visits: 4388251,
    favorites: 20257,
    likeRatio: 98.0,
    asOf: '2026-12-08',
    sourceChannels: ['#sneak-peeks', '#showcase', '#devlog'],
    shots: [],
  },
};
