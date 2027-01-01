import Link from 'next/link';
import PostCard from '@/components/blog/PostCard';
import SectionHeading from '@/components/ui/SectionHeading';
import { getPosts } from '@/lib/blog';

/**
 * Three buying guides. Renders nothing while there are none: an empty strip on
 * a homepage reads as an unfinished site.
 */
export default async function BlogTeasers() {
  const posts = await getPosts(3);
  if (posts.length === 0) return null;

  return (
    <section className="border-t border-line py-14 sm:py-20" aria-labelledby="blog-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          title="Before you buy"
          titleId="blog-title"
          intro="Plain answers on price, plate thickness and gold plating."
          action={
            <Link
              href="/blog"
              className="text-sm font-semibold text-link transition-colors hover:text-link-hover"
            >
              All belt guides →
            </Link>
          }
        />

        <ul className="mt-9 grid gap-8 md:grid-cols-3 md:gap-6">
          {posts.map((post) => (
            <li key={post.slug}>
              <PostCard post={post} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
