import type { Metadata } from 'next';

/**
 * Search titles and descriptions.
 *
 * One map rather than 25 hand-edited pages, in the same shape as the SEO
 * team's sheet, so the next revision is a diff here instead of a hunt through
 * the app directory. The keyword lists are the team's own.
 *
 * Rules the copy follows:
 *
 * 1. NO THIRD-PARTY TRADEMARKS. The sheet put other companies' names in a
 *    title and description. Naming another company's marks in a title tag is a
 *    public claim, in Google's results, that you sell their goods, which is
 *    the fact pattern that draws takedowns and lawsuits. Replica belt sellers
 *    have been sued for exactly this. The search intent is kept with
 *    "replica", "wrestling" and the names of sports.
 *
 * 2. TITLES FIT. The sheet's titles ran to 89 characters with the same three
 *    phrases in each ("for Sale | Custom & Replica | ..."). Google cuts them
 *    at about 60, so the brand at the end never showed and every result looked
 *    alike. Titles here leave out the brand; pageMeta adds it when it fits.
 *
 * 3. DESCRIPTIONS are at most 160 characters, describe that page only, and
 *    promise nothing the page does not say.
 */

/** The name customers see in search results. It matches the web address. */
export const SEARCH_BRAND = 'MA Wrestling Belts';

/** Shown when a page without its own photo is shared. Made by scripts/make-brand-images.mjs. */
export const SHARE_IMAGE = {
  url: '/share-card.jpg',
  width: 1200,
  height: 630,
  alt: 'A championship belt with a gold eagle centre plate',
};

const MAX_TITLE = 60;

export interface PageSeo {
  title: string;
  description: string;
  /**
   * The keywords meta tag. Google has ignored it since 2009. It is here
   * because the SEO team's sheet asks for it and it costs nothing.
   */
  keywords?: string[];
}

export const PAGE_SEO: Record<string, PageSeo> = {
  '/': {
    title: 'MA Wrestling Belts | Custom & Replica Championship Belts',
    description:
      'Championship belts made by hand in our own workshop: wrestling, boxing, MMA and fantasy league titles in brass, zinc or CNC. Free shipping to USA, UK, Canada.',
    keywords: [
      'championship belts custom',
      'heavy weight belt',
      'wrestling golden champion belt',
      'custom wrestling belts',
      'replica championship belts',
    ],
  },

  '/collections': {
    title: 'Championship Belt Collections',
    description:
      'Browse championship belts by metal or by sport: brass, zinc, 24K gold and CNC plates for wrestling, boxing, MMA, football and fantasy leagues.',
  },

  '/collections/all-championship-belts': {
    title: 'All Championship Belts for Sale',
    description:
      'Every championship belt we make, from 2mm brass to 6mm CNC with 24K gold. Choose your plate, strap and engraving. Free shipping to the USA, UK and Canada.',
    keywords: [
      'all championship belts',
      'wrestling championship belts',
      'replica championship belts',
      'custom championship belts',
    ],
  },

  '/collections/brass-championship-belts': {
    title: 'Brass Championship Belts for Sale',
    description:
      'Light, solid brass championship belts on genuine leather straps. Our lowest-priced build, made to order for gifts, costumes, children and first belts.',
    keywords: [
      'brass wrestling belts',
      'brass title belts',
      'wrestling championship belts',
      'premium brass belts',
    ],
  },

  '/collections/boxing-championship-belts': {
    title: 'Custom Boxing Championship Belts',
    description:
      'Custom boxing title belts for gyms, promotions and tournaments, made from your logo and wording. Round or shield plates, leather straps, written quote first.',
    keywords: [
      'boxing championship belt',
      'boxing belts',
      'boxing title belts',
      'custom boxing belts',
      'replica boxing belts',
      'professional boxing belts',
    ],
  },

  '/collections/zinc-championship-belts': {
    title: 'Zinc Championship Belts',
    description:
      'Zinc championship belts with deep-etched plates that hold fine scrollwork and lettering. See how zinc compares with brass and CNC before you order.',
    keywords: [
      'zinc wrestling belts',
      'zinc championship belt',
      'zinc replica belts',
      'custom zinc championship belts',
      'wrestling title belts',
    ],
  },

  '/collections/24k-gold-championship-belts': {
    title: '24K Gold Championship Belts',
    description:
      'Championship belts plated in real 24K gold over polished nickel, some with silver detail. Choose the plate thickness, leather colour and engraving.',
    keywords: [
      '24K gold wrestling belts',
      'gold championship belts',
      'gold plated championship belts',
      'custom gold championship belts',
    ],
  },

  '/collections/hd-cnc-championship-belts': {
    title: 'HD & CNC Championship Belts',
    description:
      'Championship belts with plates cut by machine from solid metal, in 4mm, 6mm and thicker builds. Crisp lettering and deep relief, in gold or silver finishes.',
    keywords: [
      'cnc championship belts',
      'hd cnc wrestling belts',
      'cnc wrestling belts',
      'precision championship belts',
    ],
  },

  '/collections/custom-championship-belts': {
    title: 'Custom Title Belts & Designs',
    description:
      'Custom title belts with your own side plates, printed leather, colours and engraving. Order a design as shown, or send us your artwork for a quote.',
    keywords: [
      'personalized championship belts',
      'custom wrestling belts',
      'custom title belts',
      'personalized wrestling belts',
      'championship belt maker',
    ],
  },

  '/collections/football-championship-belts': {
    title: 'Football Championship Belts',
    description:
      'Championship belts for football leagues, rivalry games and season awards. Put your league name in the centre and the winner on the plate. Made to order.',
    keywords: [
      'football championship belt',
      'football title belts',
      'custom football belts',
      'fantasy football championship belt',
    ],
  },

  '/collections/basketball-championship-belts': {
    title: 'Custom Basketball Championship Belts',
    description:
      'Basketball championship belts for leagues, tournaments and MVP awards, made to order with your league name, colours and engraving.',
    keywords: [
      'basketball championship belt',
      'basketball title belts',
      'custom basketball belts',
      'basketball trophy belt',
    ],
  },

  '/collections/hockey-championship-belts': {
    title: 'Custom Hockey Championship Belts',
    description:
      'Hockey championship belts for leagues, tournaments and season awards, made to order with your league name, colours and engraving.',
    keywords: [
      'hockey championship belt',
      'hockey title belts',
      'custom hockey belts',
      'hockey trophy belt',
    ],
  },

  '/collections/baseball-championship-belts': {
    title: 'Custom Baseball Championship Belts',
    description:
      'Baseball championship belts for leagues, tournaments and season awards, made to order with your league name, colours and engraving.',
    keywords: [
      'baseball championship belt',
      'baseball title belts',
      'custom baseball belts',
      'baseball trophy belt',
    ],
  },

  '/collections/wrestling-championship-belts': {
    title: 'Wrestling Championship Belts for Sale',
    description:
      'Wrestling championship belts in heavyweight, tag team, women’s and classic designs. Etched or CNC-cut metal plates on leather, with your name engraved.',
    keywords: [
      'wrestling belts',
      'championship wrestling belts',
      'replica wrestling belts',
      'custom wrestling belts',
    ],
  },

  '/collections/mma-championship-belts': {
    title: 'Custom MMA Championship Belts',
    description:
      'MMA championship belts for promotions, grappling events and gyms. Add your logo and weight classes. CNC-cut plates, leather straps, quote before you pay.',
    keywords: [
      'mma championship belt',
      'mma belts',
      'custom mma belts',
      'mixed martial arts belts',
      'cage fighting championship belts',
    ],
  },

  '/collections/fantasy-league-belts': {
    title: 'Fantasy Football Championship Belts',
    description:
      'Custom fantasy football championship belts with your league name and the champion’s name on the plate. Design yours on screen and get a written quote.',
    keywords: [
      'fantasy championship belts',
      'fantasy football belt',
      'fantasy sports belts',
      'custom fantasy league belts',
    ],
  },

  '/build': {
    title: 'Design Your Own Championship Belt',
    description:
      'Design your own championship belt on screen: shape, plates, leather, stitching and engraving. Add your logo, then send it to us for a written quote.',
    keywords: [
      'custom championship belt builder',
      'design your own championship belt',
      'create your own championship belt',
      'personalized championship belt',
    ],
  },

  '/custom': {
    title: 'Custom Championship & Wrestling Belts',
    description:
      'Custom championship belts made from your logo, sketch or idea, for promotions, leagues, companies and gifts. See the steps, guide prices and past work.',
  },

  '/about': {
    title: 'About Our Championship Belt Workshop',
    description:
      'MA Wrestling Belts makes championship belts in its own workshop. See how plates are cut and plated, how straps are made and how each belt is put together.',
    keywords: [
      'ma wrestling belts',
      'championship belt manufacturer',
      'custom championship belts',
      'replica championship belts',
      'wrestling belt manufacturer',
    ],
  },

  '/pricing': {
    title: 'Championship Belt Prices by Build',
    description:
      'Championship belt prices for every build: 2mm brass, 4mm, 6mm CNC, stacked and thicker plates. See what changes the price and what is included.',
    keywords: [
      'custom championship belt prices',
      'championship belt cost',
      'custom belt pricing',
      'replica championship belt prices',
    ],
  },

  '/faqs': {
    title: 'Championship Belt FAQs',
    description:
      'Answers about ordering a championship belt: build time, shipping, sizing, 24K gold plating, leather, payment, custom designs and returns.',
    keywords: [
      'custom championship belt faq',
      'wrestling belt faqs',
      'replica championship belt questions',
      'championship belt help',
    ],
  },

  '/reviews': {
    title: 'Customer Reviews',
    description:
      'Read what customers say about their championship belts, see the photos they sent in, and leave a review of your own belt.',
    keywords: [
      'customer reviews',
      'wrestling belt reviews',
      'custom championship belt reviews',
      'replica belt reviews',
    ],
  },

  '/contact': {
    title: 'Contact Us About a Championship Belt',
    description:
      'Ask about a custom championship belt, an order or a bulk quote. Send a message from this page, or reach us on WhatsApp or by email.',
    keywords: [
      'contact championship belt manufacturer',
      'custom championship belt support',
      'wrestling belt customer service',
      'championship belt contact',
    ],
  },

  '/track-order': {
    title: 'Track Your Order',
    description:
      'Check the status of your championship belt order with your order reference and email address.',
    keywords: [
      'track order',
      'order tracking',
      'championship belt order status',
      'custom belt order tracking',
    ],
  },

  '/blog': {
    title: 'Championship Belt Guides',
    description:
      'Plain guides to championship belts: what they cost, which plate to choose, how they are made, and how to measure, clean and design one.',
    keywords: [
      'wrestling belt blog',
      'championship belt guides',
      'custom championship belt blog',
      'wrestling belt news',
    ],
  },
};

/** Adds the brand when the title has room for it, so neither part is ever cut off. */
export function withBrand(title: string): string {
  if (title.includes(SEARCH_BRAND)) return title;
  const full = `${title} | ${SEARCH_BRAND}`;
  return full.length <= MAX_TITLE ? full : title;
}

interface MetaOptions extends PageSeo {
  path: string;
  /** Share picture. Defaults to the site's own card. */
  image?: { url: string; alt: string };
  type?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
}

/**
 * Complete metadata for a page that search engines may list.
 *
 * Every field is set each time because Next.js replaces a parent's openGraph
 * block instead of merging into it. That is how 19 pages, including every
 * collection, ended up with no picture when shared on Facebook or WhatsApp.
 */
export function pageMeta({
  title,
  description,
  path,
  keywords,
  image,
  type = 'website',
  publishedTime,
  modifiedTime,
}: MetaOptions): Metadata {
  const full = withBrand(title);
  const images = [image ?? SHARE_IMAGE];

  return {
    // Absolute, so the layout's template does not add the brand a second time.
    title: { absolute: full },
    description,
    ...(keywords && { keywords }),
    alternates: { canonical: path },
    openGraph: {
      type,
      siteName: SEARCH_BRAND,
      locale: 'en_US',
      title: full,
      description,
      url: path,
      images,
      ...(type === 'article' && { publishedTime, modifiedTime }),
    },
    twitter: { card: 'summary_large_image', title: full, description, images },
  };
}

/** Metadata for a path in the map above, or null when there is no entry. */
export function seoFor(path: string): Metadata | null {
  const entry = PAGE_SEO[path];
  return entry ? pageMeta({ ...entry, path }) : null;
}
