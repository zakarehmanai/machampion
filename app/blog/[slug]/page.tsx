import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import PostCard from '@/components/blog/PostCard';
import BuildPriceTable from '@/components/pricing/BuildPriceTable';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import JsonLd from '@/components/seo/JsonLd';
import { getPostBySlug, getPosts, getRelatedPosts } from '@/lib/blog';
import { buildPrices } from '@/lib/builds';
import { formatPrice } from '@/lib/format';
import { getShopProducts } from '@/lib/products';
import { pageMeta } from '@/lib/seoMeta';
import { site } from '@/lib/site';

interface Params {
  params: Promise<{ slug: string }>;
}

/* Prices inside the guides come from the belts on sale, so refresh with them. */
export const revalidate = 300;

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: 'Post not found' };

  return pageMeta({
    title: post.seoTitle ?? post.title,
    description: post.excerpt,
    path: `/blog/${slug}`,
    image: post.cover && { url: post.cover.src, alt: post.cover.alt },
    type: 'article',
    publishedTime: post.date,
    modifiedTime: post.updated,
  });
}

/** Live build prices inside a guide: write <BuildPrices /> in the MDX file. */
async function BuildPrices() {
  return (
    <div className="mt-7">
      <BuildPriceTable
        builds={buildPrices(await getShopProducts())}
        caption="Championship belt builds and what they cost in our shop"
      />
    </div>
  );
}

/** "$270" for <From build="4mm Standard" />: what that build starts at today. */
async function From({ build }: { build: string }) {
  const found = buildPrices(await getShopProducts()).find((b) => b.name === build);
  return <>{found ? formatPrice(found.min, found.currency) : 'the price on our price list'}</>;
}

/** What each person pays when a league of 8 to 14 splits a belt: <SplitPrices />. */
async function SplitPrices() {
  const prices = buildPrices(await getShopProducts());
  const builds = ['2mm Brass', '4mm Standard', '6mm CNC'].flatMap((name) => prices.find((b) => b.name === name) ?? []);
  if (builds.length === 0) return null;

  const { table: Table, th: Th, td: Td } = components;
  return (
    <Table>
      <thead>
        <tr>
          <Th>People in the league</Th>
          {builds.map((b) => <Th key={b.name}>{b.name}, {formatPrice(b.min, b.currency)}</Th>)}
        </tr>
      </thead>
      <tbody>
        {[8, 10, 12, 14].map((people) => (
          <tr key={people}>
            <Td>{people}</Td>
            {/* Rounded up to the cent, so the shares always cover the belt. */}
            {builds.map((b) => <Td key={b.name}>{formatPrice(Math.ceil((b.min * 100) / people) / 100, b.currency)}</Td>)}
          </tr>
        ))}
      </tbody>
    </Table>
  );
}

/* Times come from lib/site.ts, so a guide can never promise something else. */
const Processing = () => <>{site.fulfilment.processingTime}</>;
const Delivery = () => <>{site.fulfilment.shippingTime}</>;

/**
 * MDX element mapping.
 *
 * Posts are written as plain markdown, so every element needs a style here.
 * Without this the prose inherits nothing and renders as an unstyled wall.
 */
const components = {
  BuildPrices,
  From,
  SplitPrices,
  Processing,
  Delivery,
  h2: (p: React.ComponentProps<'h2'>) => (
    <h2 className="mt-12 text-2xl leading-tight text-ink sm:text-3xl" {...p} />
  ),
  h3: (p: React.ComponentProps<'h3'>) => (
    <h3 className="mt-8 font-body text-lg font-semibold normal-case leading-snug tracking-normal text-ink" {...p} />
  ),
  p: (p: React.ComponentProps<'p'>) => (
    <p className="mt-5 text-base leading-relaxed text-muted sm:text-[1.0625rem]" {...p} />
  ),
  ul: (p: React.ComponentProps<'ul'>) => (
    <ul className="mt-5 flex list-disc flex-col gap-2 pl-5 text-base leading-relaxed text-muted marker:text-gold sm:text-[1.0625rem]" {...p} />
  ),
  ol: (p: React.ComponentProps<'ol'>) => (
    <ol className="mt-5 flex list-decimal flex-col gap-2 pl-5 text-base leading-relaxed text-muted marker:font-semibold marker:text-ink sm:text-[1.0625rem]" {...p} />
  ),
  strong: (p: React.ComponentProps<'strong'>) => <strong className="font-semibold text-ink" {...p} />,
  a: ({ href = '', ...rest }: React.ComponentProps<'a'>) => {
    const style = 'text-link underline decoration-link/35 underline-offset-4 hover:decoration-link';
    return href.startsWith('/') ? (
      <Link href={href} className={style} {...rest} />
    ) : (
      <a href={href} className={style} target="_blank" rel="noopener noreferrer" {...rest} />
    );
  },
  table: (p: React.ComponentProps<'table'>) => (
    <div className="border-plate mt-7 overflow-x-auto rounded-plate bg-surface">
      <table className="w-full border-collapse text-left text-sm" {...p} />
    </div>
  ),
  th: (p: React.ComponentProps<'th'>) => (
    <th scope="col" className="border-b border-line px-4 py-3 align-bottom font-semibold text-ink" {...p} />
  ),
  td: (p: React.ComponentProps<'td'>) => (
    <td className="border-b border-line/60 px-4 py-3 align-top text-muted first:font-semibold first:text-ink" {...p} />
  ),
  blockquote: (p: React.ComponentProps<'blockquote'>) => (
    <blockquote className="border-plate mt-7 rounded-plate bg-surface px-5 pb-5 text-base leading-relaxed text-muted" {...p} />
  ),
};

const longDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export default async function BlogPostPage({ params }: Params) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const related = await getRelatedPosts(post);
  const edited = post.updated !== post.date;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pb-20 sm:pt-10">
      <article className="mx-auto max-w-3xl">
        <Breadcrumbs
          className="mb-7"
          crumbs={[
            { name: 'Home', path: '/' },
            { name: 'Belt guides', path: '/blog' },
            { name: post.title, path: `/blog/${post.slug}` },
          ]}
        />

        <header>
          <h1 className="text-4xl leading-[1] text-ink sm:text-5xl">{post.title}</h1>
          {post.excerpt && <p className="mt-5 text-lg leading-relaxed text-muted">{post.excerpt}</p>}
          <p className="mt-5 text-sm text-subtle">
            {edited ? 'Updated ' : ''}
            <time dateTime={post.updated}>{longDate(post.updated)}</time>
            {' · '}
            {post.readingMinutes} min read
          </p>
        </header>

        {post.cover && (
          <div className="border-plate relative mt-8 aspect-[16/9] overflow-hidden rounded-plate bg-surface">
            <Image
              src={post.cover.src}
              alt={post.cover.alt}
              fill
              priority
              fetchPriority="high"
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
            />
          </div>
        )}

        <div className="mt-8">
          {/*
            remark-gfm is required, not optional: without it markdown tables
            render as literal pipe characters.
          */}
          <MDXRemote
            source={post.content}
            components={components}
            options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
          />
        </div>

        {post.shop.length > 0 && (
          <nav aria-label="Shop pages for this guide" className="border-plate mt-12 rounded-plate bg-surface p-6">
            <h2 className="font-body text-base font-semibold normal-case tracking-normal text-ink">Where to go next</h2>
            <ul className="mt-4 flex flex-wrap gap-2.5">
              {post.shop.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-block rounded-plate border border-subtle/40 px-4 py-2.5 text-sm text-ink transition-colors hover:border-primary hover:text-link"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </article>

      {related.length > 0 && (
        <section aria-labelledby="more-guides" className="mt-16 border-t border-line pt-12">
          <h2 id="more-guides" className="text-2xl text-ink">More belt guides</h2>
          <ul className="mt-7 grid gap-8 md:grid-cols-3 md:gap-6">
            {related.map((other) => (
              <li key={other.slug}>
                <PostCard post={other} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.excerpt,
          datePublished: post.date,
          dateModified: post.updated,
          mainEntityOfPage: `${site.url}/blog/${post.slug}`,
          author: { '@type': 'Organization', name: site.name, url: `${site.url}/about` },
          publisher: { '@id': `${site.url}/#organization` },
          ...(post.cover && { image: `${site.url}${post.cover.src}` }),
        }}
      />
    </div>
  );
}
