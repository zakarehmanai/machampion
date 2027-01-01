import type { Metadata } from 'next';
import PageShell from '@/components/ui/PageShell';
import WishlistView from '@/components/wishlist/WishlistView';

export const metadata: Metadata = {
  title: 'Wishlist',
  description: 'Belts you have saved.',
  alternates: { canonical: '/wishlist' },
  robots: { index: false, follow: true },
};

export default function WishlistPage() {
  return (
    <PageShell
      eyebrow="Wishlist"
      title="Saved belts"
      intro="Kept on this device. No account, no sign-up."
    >
      <WishlistView />
    </PageShell>
  );
}
