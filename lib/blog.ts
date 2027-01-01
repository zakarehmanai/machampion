/**
 * Blog posts, read from `content/blog/*.mdx` at build time.
 *
 * To publish a post: drop a `.mdx` file in that folder with frontmatter. No
 * code changes, no rebuild config, no CMS. A post with `draft: true` is
 * ignored, so drafts can live in the repo safely.
 *
 * Frontmatter:
 *   title, excerpt, date     required
 *   seoTitle                 when the title is too long for a search result
 *   updated                  the day of the last real edit, never a fake refresh
 *   order                    lower comes first among posts of the same date
 *   cover: { src, alt }      a photo of one of our own belts, 1120x630, in
 *                            public/blog, with a 720x405 .webp of the same name
 *                            in public/blog/sm for the cards
 *   shop: [{ label, href }]  the shop pages a reader is likely to want next
 *   related: [slug]          other posts to suggest, most useful first
 *
 * Posts can use <BuildPrices />, <SplitPrices />, <From build="6mm CNC" />,
 * <Processing /> and <Delivery />. Use them instead of typing a price or a
 * delivery time, so a guide never disagrees with the shop.
 */

import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const BLOG_DIR = path.join(process.cwd(), 'content', 'blog');

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  /** Last real edit. Same as `date` until frontmatter carries `updated`. */
  updated: string;
  /** Shorter title for search results, when the page title is too long for one. */
  seoTitle?: string;
  order: number;
  readingMinutes: number;
  cover?: { src: string; alt: string };
  tags: string[];
  shop: { label: string; href: string }[];
  related: string[];
  /** Raw MDX body, rendered by the [slug] route. */
  content: string;
}

const WORDS_PER_MINUTE = 210;

const day = (value: unknown): string => new Date(value as string).toISOString().slice(0, 10);

function parseFile(filename: string): BlogPost | null {
  const raw = fs.readFileSync(path.join(BLOG_DIR, filename), 'utf8');
  const { data, content } = matter(raw);

  if (data.draft === true) return null;
  if (!data.title || !data.date) return null;

  const words = content.trim().split(/\s+/).length;

  return {
    slug: data.slug || filename.replace(/\.mdx$/, ''),
    title: String(data.title),
    excerpt: String(data.excerpt ?? ''),
    date: day(data.date),
    updated: day(data.updated ?? data.date),
    seoTitle: data.seoTitle ? String(data.seoTitle) : undefined,
    order: Number(data.order ?? 0),
    readingMinutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
    cover: data.cover?.src ? { src: data.cover.src, alt: data.cover.alt ?? '' } : undefined,
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    shop: Array.isArray(data.shop) ? data.shop : [],
    related: Array.isArray(data.related) ? data.related.map(String) : [],
    content,
  };
}

/**
 * A missing folder is an error on purpose. The site then keeps showing the last
 * good copy of the page. An empty list would replace it with a page, or a
 * sitemap, that has no guides.
 */
function loadPosts(): BlogPost[] {
  return fs
    .readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith('.mdx'))
    .map(parseFile)
    .filter((p): p is BlogPost => p !== null)
    .sort((a, b) => b.date.localeCompare(a.date) || a.order - b.order);
}

export async function getPosts(limit?: number): Promise<BlogPost[]> {
  const all = loadPosts();
  return limit ? all.slice(0, limit) : all;
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  return loadPosts().find((p) => p.slug === slug) ?? null;
}

/** The posts named in `related`, topped up with others so there are always `limit`. */
export async function getRelatedPosts(post: BlogPost, limit = 3): Promise<BlogPost[]> {
  const others = loadPosts().filter((p) => p.slug !== post.slug);
  const named = post.related.flatMap((slug) => others.find((p) => p.slug === slug) ?? []);
  return [...named, ...others.filter((p) => !named.includes(p))].slice(0, limit);
}
