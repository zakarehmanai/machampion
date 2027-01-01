import Image from 'next/image';
import Link from 'next/link';
import type { BlogPost } from '@/lib/blog';

interface Props {
  post: Pick<BlogPost, 'slug' | 'title' | 'excerpt' | 'readingMinutes' | 'cover'>;
  /** Heading level, so the page outline stays in order wherever the card is used. */
  as?: 'h2' | 'h3';
  priority?: boolean;
}

/** The small copy of a cover. See the note on covers in lib/blog.ts. */
const small = (src: string) => src.replace(/^\/blog\/(.+)\.jpg$/, '/blog/sm/$1.webp');

/** One guide, as a card. Used on the guides page, the homepage and under each guide. */
export default function PostCard({ post, as: Title = 'h3', priority = false }: Props) {
  return (
    <Link href={`/blog/${post.slug}`} className="group flex h-full flex-col">
      {post.cover && (
        <span className="border-plate relative block aspect-[16/9] overflow-hidden rounded-plate bg-surface">
          <Image
            src={small(post.cover.src)}
            alt={post.cover.alt}
            fill
            priority={priority}
            fetchPriority={priority ? 'high' : undefined}
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        </span>
      )}
      <Title className="mt-4 font-body text-lg font-semibold normal-case leading-snug tracking-normal text-ink transition-colors group-hover:text-link">
        {post.title}
      </Title>
      <span className="mt-2 text-sm leading-relaxed text-muted">{post.excerpt}</span>
      <span className="mt-3 text-sm text-subtle">{post.readingMinutes} min read</span>
    </Link>
  );
}
