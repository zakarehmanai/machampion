import Image from 'next/image';
import Link from 'next/link';
import CollectionView from './CollectionView';
import BuildPriceTable from '@/components/pricing/BuildPriceTable';
import Accordion from '@/components/ui/Accordion';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import Button from '@/components/ui/Button';
import RichText, { plainText } from '@/components/ui/RichText';
import JsonLd from '@/components/seo/JsonLd';
import { faqJsonLd } from '@/lib/seo';
import { toCard } from '@/lib/card';
import { buildPrices } from '@/lib/builds';
import { getCustomGalleryProducts, getShopProducts } from '@/lib/products';
import { collectionPath, PER_PAGE, type CollectionData } from '@/lib/collectionPage';

interface Props {
  data: CollectionData;
  page: number;
}

/**
 * The body of a collection page, used for page 1 and for /page/2 onwards.
 *
 * Buying advice and questions appear on page 1 only. Repeating them on every
 * page would give search engines several copies of the same text to choose
 * between.
 */
export default async function CollectionPage({ data, page }: Props) {
  const { slug, content, products, totalPages } = data;
  const first = page === 1;
  const cards = products.map(toCard);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pb-20 sm:pt-10">
      <Breadcrumbs
        crumbs={[
          { name: 'Home', path: '/' },
          { name: 'Collections', path: '/collections' },
          { name: data.name, path: collectionPath(slug) },
          ...(first ? [] : [{ name: `Page ${page}`, path: collectionPath(slug, page) }]),
        ]}
      />

      <header className="mt-6 max-w-3xl">
        <h1 className="text-4xl text-ink sm:text-5xl">
          {content.heading}
          {!first && <span className="block pt-2 text-xl text-muted">Page {page} of {totalPages}</span>}
        </h1>
        {first && <p className="mt-5 text-base leading-relaxed text-muted">{content.intro}</p>}
      </header>

      <div className="mt-10">
        {cards.length > 0 ? (
          <CollectionView
            products={cards}
            basePath={collectionPath(slug)}
            page={page}
            perPage={PER_PAGE}
          />
        ) : (
          <MadeToOrder />
        )}
      </div>

      {first && (
        <>
          {content.sections.length > 0 && (
            <div className="mt-20 grid gap-x-14 gap-y-12 border-t border-line pt-14 lg:grid-cols-2">
              {content.sections.map((section) => (
                <section key={section.title} className="max-w-xl">
                  <h2 className="text-2xl text-ink">{section.title}</h2>
                  {section.paragraphs.map((p) => (
                    <p key={p} className="mt-4 text-base leading-relaxed text-muted">
                      <RichText>{p}</RichText>
                    </p>
                  ))}
                </section>
              ))}
            </div>
          )}

          {content.buildTable && (
            <section className="mt-14" aria-labelledby="builds-title">
              <h2 id="builds-title" className="mb-6 text-2xl text-ink">Builds and prices</h2>
              <BuildPriceTable
                builds={buildPrices(await getShopProducts())}
                caption="Championship belt builds compared by plate, best use and price"
              />
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
                Ranges cover every design in the shop. A few designs come in other builds, and each
                belt’s page shows its own prices.
              </p>
            </section>
          )}

          {content.faqs.length > 0 && (
            <section className="mt-16 max-w-3xl" aria-labelledby="questions-title">
              <h2 id="questions-title" className="text-2xl text-ink">Common questions</h2>
              <div className="mt-5 border-t border-line">
                {content.faqs.map((faq) => (
                  <Accordion key={faq.question} {...faq} />
                ))}
              </div>
              <JsonLd
                data={faqJsonLd(content.faqs.map((f) => ({ ...f, answer: plainText(f.answer) })))}
              />
            </section>
          )}

          {content.links.length > 0 && (
            <nav aria-label="Related pages" className="mt-16 border-t border-line pt-8">
              <h2 className="font-body text-base font-semibold normal-case tracking-normal text-ink">Keep looking</h2>
              <ul className="mt-4 flex flex-wrap gap-2.5">
                {content.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="border-plate inline-block rounded-plate bg-surface px-4 py-2.5 text-sm text-ink transition-colors hover:border-primary hover:text-link"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </>
      )}
    </div>
  );
}

/**
 * Shown in place of a product grid when a collection has no ready designs.
 *
 * These pages used to say "Nothing listed here yet", which told a boxing
 * promoter we do not make boxing belts. We do; they are made to order.
 */
async function MadeToOrder() {
  // Only belts with a page to link to. A gallery piece made for one customer has none.
  const work = (await getCustomGalleryProducts())
    .filter((p) => p.images[0] && p.visibility.shop)
    .slice(0, 3);

  return (
    <div className="border-plate grid gap-8 rounded-plate bg-surface p-6 sm:p-8 lg:grid-cols-2 lg:items-center">
      <div>
        <h2 className="text-2xl text-ink sm:text-3xl">Made to order from your design</h2>
        <ol className="mt-6 flex list-decimal flex-col gap-2.5 pl-5 text-base leading-relaxed text-muted marker:font-semibold marker:text-ink">
          <li>Design it on screen, or send us a logo, a sketch or a photo.</li>
          <li>We reply with a written price and draw the plate artwork.</li>
          <li>You confirm the design, and only then do we make the belt.</li>
        </ol>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Button href="/build" size="lg">Design your belt</Button>
          <Button href="/custom" variant="secondary" size="lg">How it works</Button>
        </div>
      </div>

      {work.length > 0 && (
        <div>
          <p className="mb-3 text-sm text-muted">Recent work from our benches</p>
          <ul className="grid grid-cols-3 gap-3">
            {work.map((belt) => {
              const photo = belt.images[0]!;
              return (
                <li key={belt.id}>
                  <Link href={`/products/${belt.slug}`} className="group block">
                    <span className="border-plate relative block aspect-square overflow-hidden rounded-plate bg-canvas">
                      <Image
                        src={photo.thumb ?? photo.src}
                        alt={photo.alt}
                        fill
                        sizes="(max-width: 1024px) 30vw, 16vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
