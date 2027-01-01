import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AdminShell from '@/components/admin/AdminShell';
import ProductForm from '@/components/admin/ProductForm';
import { getProductToEdit } from '@/lib/products';
import type { Product } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Edit belt — Admin',
  robots: { index: false, follow: false, nocache: true },
};

interface Params {
  params: Promise<{ slug: string }>;
}

export default async function AdminProductPage({ params }: Params) {
  const { slug } = await params;
  const isNew = slug === 'new';

  let product: Product | null = null;
  if (!isNew) {
    try {
      // Finds hidden belts too: editing one is how it gets un-hidden.
      product = await getProductToEdit(slug);
    } catch (error) {
      console.error('[admin/products] could not read the belt to edit:', error);
      return (
        <AdminShell title="Edit belt" intro={`Editing /products/${slug}`}>
          <p role="alert" className="rounded-plate border border-line p-5 text-sm leading-relaxed text-muted">
            The database is not answering, so this belt cannot be edited right now. Nothing has been
            changed. Wait a minute and reload the page.
          </p>
        </AdminShell>
      );
    }
  }

  if (!isNew && !product) notFound();

  return (
    <AdminShell
      title={isNew ? 'New belt' : (product?.name ?? 'Edit belt')}
      intro={
        isNew
          ? 'Add a belt to the catalogue. It goes live as soon as you save, unless you untick “Visible in shop”.'
          : `Editing /products/${slug}`
      }
    >
      <ProductForm product={product} />
    </AdminShell>
  );
}
