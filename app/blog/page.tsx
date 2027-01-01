import type { Metadata } from 'next';
import { seoFor } from '@/lib/seoMeta';
import PageShell from '@/components/ui/PageShell';
import EmptyState from '@/components/ui/EmptyState';
import PostCard from '@/components/blog/PostCard';
import { getPosts } from '@/lib/blog';

export const metadata: Metadata = { ...seoFor('/blog')! };

export default async function BlogPage() {
  const posts = await getPosts();

  return (
    <PageShell
      path="/blog"
      name="Belt guides"
      title="Championship belt guides"
      intro="What belts cost, which plate to choose, how they are made, and how to measure, clean and design one."
    >
      {posts.length === 0 ? (
        <EmptyState title="No guides yet" body="The first ones are being written." />
      ) : (
        <ul className="grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, i) => (
            <li key={post.slug}>
              <PostCard post={post} as="h2" priority={i < 2} />
            </li>
          ))}
        </ul>
      )}
    </PageShell>
  );
}
