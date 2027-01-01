/**
 * Navigation model. Shared by the desktop mega-menu, the mobile drawer and the
 * footer so the three can never drift apart.
 */

// From ./leagues and not ./tiers: the menus run in the browser, and ./tiers would bring the whole tier table along.
import { LEAGUE_COLLECTIONS } from './leagues';

export interface NavLink {
  label: string;
  href: string;
  /** Shown in the mega-menu only. */
  hint?: string;
}

export interface NavGroup {
  label: string;
  /** One extra link under the group in the desktop menu. */
  more?: NavLink;
  links: NavLink[];
}

/** Mirrors data/tiers.json. Kept as links so nav never needs an async read. */
export const TIER_LINKS: NavLink[] = [
  {
    label: 'All Belts',
    href: '/collections/all-championship-belts',
    hint: 'Everything we build',
  },
  { label: 'Brass', href: '/collections/brass-championship-belts', hint: 'Lightest, lowest price' },
  // Boxing is a sport, not a metal, and it already sits under Shop by Sport.
  // Listing it here too put the same page in two menus.
  { label: 'Zinc', href: '/collections/zinc-championship-belts', hint: 'Cast metal plates' },
  { label: '24K Gold', href: '/collections/24k-gold-championship-belts', hint: 'Real gold plating' },
  { label: 'HD & CNC', href: '/collections/hd-cnc-championship-belts', hint: 'Cut from solid metal' },
  { label: 'Custom Designs', href: '/collections/custom-championship-belts', hint: 'Your name and logo' },
];

export const LEAGUE_LINKS: NavLink[] = LEAGUE_COLLECTIONS.map((c) => ({
  label: c.name,
  href: `/collections/${c.slug}`,
  hint: c.blurb,
}));

export const MAIN_NAV: NavGroup[] = [
  {
    label: 'Shop by Material',
    more: { label: 'Compare prices by build', href: '/pricing' },
    links: TIER_LINKS,
  },
  {
    label: 'Shop by Sport',
    more: { label: 'All collections', href: '/collections' },
    links: LEAGUE_LINKS,
  },
  {
    label: 'Custom',
    links: [
      { label: 'Belt Builder', href: '/build', hint: 'Design yours step by step' },
      { label: 'How Custom Orders Work', href: '/custom', hint: 'From sketch to finished belt' },
      { label: 'Prices', href: '/pricing', hint: 'What each build costs' },
    ],
  },
  {
    label: 'Info',
    links: [
      { label: 'About Us', href: '/about' },
      { label: 'FAQs', href: '/faqs' },
      { label: 'Reviews', href: '/reviews' },
      { label: 'Belt Guides', href: '/blog' },
      { label: 'Track Order', href: '/track-order' },
      { label: 'Contact', href: '/contact' },
    ],
  },
];

export const POLICY_LINKS: NavLink[] = [
  { label: 'Privacy Policy', href: '/policies/privacy' },
  { label: 'Refund Policy', href: '/policies/refund' },
  { label: 'Shipping Policy', href: '/policies/shipping' },
  { label: 'Terms of Service', href: '/policies/terms' },
];
