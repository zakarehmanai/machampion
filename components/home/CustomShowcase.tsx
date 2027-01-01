import SectionHeading from '@/components/ui/SectionHeading';
import Button from '@/components/ui/Button';
import BuildCard from '@/components/product/BuildCard';
import { getCustomGalleryProducts } from '@/lib/products';

/** Belts ticked "Custom gallery" in the admin panel, as examples of our work. */
export default async function CustomShowcase() {
  const builds = (await getCustomGalleryProducts()).slice(0, 3);
  if (builds.length === 0) return null;

  return (
    <section className="border-t border-line py-14 sm:py-20" aria-labelledby="custom-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          title="Belts we have built"
          titleId="custom-title"
          intro="Bring us artwork, a logo or a rough sketch, and we will make a belt from it."
          action={<Button href="/custom">How custom orders work</Button>}
        />

        <ul className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {builds.map((build) => (
            <li key={build.id}>
              <BuildCard build={build} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
