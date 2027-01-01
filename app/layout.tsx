import type { Metadata, Viewport } from 'next';
import { Anton, Archivo } from 'next/font/google';
import { site } from '@/lib/site';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { visibleNav } from '@/lib/collectionCounts';
import { themeInitScript } from '@/lib/theme';
import PageSlot from '@/components/layout/PageSlot';
import WhenArrived from '@/components/layout/WhenArrived';
import CartDrawer from '@/components/cart/CartDrawer';
import Toaster from '@/components/ui/Toaster';
import WhatsAppFloat from '@/components/ui/WhatsAppFloat';
import ExitIntentModal from '@/components/ui/ExitIntentModal';
import SupportWidget from '@/components/support/SupportWidget';
import { supportAvailable } from '@/lib/support/identity';
import JsonLd from '@/components/seo/JsonLd';
import { organizationJsonLd, webSiteJsonLd } from '@/lib/seo';
import { SEARCH_BRAND, SHARE_IMAGE } from '@/lib/seoMeta';
import './globals.css';

/*
 * Display: heavy condensed — the weight of an arena banner / fight poster.
 *
 * The automatic stand-in font is off because it is sized for small letters and
 * our headings are all capitals. It came out 28% too wide, so a heading took an
 * extra line until Anton arrived and then pulled the page up. The stand-ins in
 * globals.css are sized for capitals.
 */
const anton = Anton({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-anton',
  display: 'swap',
  adjustFontFallback: false,
});

/* Body: clean, wide-set grotesk. Deliberately a different face, not a weight. */
const archivo = Archivo({
  subsets: ['latin'],
  variable: '--font-archivo',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${SEARCH_BRAND} | Custom & Replica Championship Belts`,
    template: `%s | ${SEARCH_BRAND}`,
  },
  description: site.description,
  openGraph: {
    type: 'website',
    siteName: SEARCH_BRAND,
    title: `${SEARCH_BRAND} | Custom & Replica Championship Belts`,
    description: site.description,
    images: [SHARE_IMAGE],
  },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
  // Multiple tokens are allowed — each verifies a different Search Console
  // user/property. Adding one never revokes an existing verification.
  verification: {
    google: [
      'QoUleaS65IhyRU2O-Fqgw7cCVRUs3f2WQYqtkSHiFD8',
      'qgZV81mPyzOl5iz_8vFvy_4P564hfZIVyKlt37GrrJo',
    ],
  },
};

export const viewport: Viewport = {
  // Matches each theme's canvas so the browser chrome follows the site.
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f7f4ef' },
    { media: '(prefers-color-scheme: dark)', color: '#0c0a08' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  /*
   * Computed once here and handed to the header, mobile menu and footer, so
   * all three hide the same under-stocked collections. Reads the cached
   * catalogue (lib/products.ts), so it adds no database traffic of its own —
   * and because that cache is tagged, an admin save refreshes the menus too.
   */
  const nav = await visibleNav();

  return (
    <html lang="en" className={`${anton.variable} ${archivo.variable}`} suppressHydrationWarning>
      <head>
        {/* Applies the stored theme before first paint — without this, a
            dark-mode visitor gets a white flash on every navigation. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-canvas text-ink antialiased">
        <WhenArrived>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-primary focus:px-4 focus:py-2 focus:font-semibold focus:text-on-primary"
          >
            Skip to content
          </a>
          {/* Site-wide identity. Emitted once here so every page inherits it and
              page-level blocks can reference it by @id rather than repeating. */}
          <JsonLd data={organizationJsonLd()} />
          <JsonLd data={webSiteJsonLd()} />

          <Header nav={nav} />
          <main id="main">
            <PageSlot>{children}</PageSlot>
          </main>
          <Footer nav={nav} year={new Date().getFullYear()} />

          {/* Global commerce and conversion islands. Each renders nothing until
              it has something to show, so none of them cost layout on first
              paint. WhatsAppFloat self-hides when no number is configured. */}
          <CartDrawer />
          <Toaster />
          <WhatsAppFloat />
          <ExitIntentModal chat={supportAvailable()} />
          {/* Support chat. An env check only — no database query on page render.
              The widget hides itself on /admin, where staff get the inbox. */}
          <SupportWidget enabled={supportAvailable()} responseTime={site.claims.responseTime} />
        </WhenArrived>
      </body>
    </html>
  );
}
