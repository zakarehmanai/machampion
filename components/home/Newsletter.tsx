import Button from '@/components/ui/Button';

/**
 * Closing panel: start a custom belt.
 *
 * TODO: no mailing provider is connected, and no giveaway terms have been
 * supplied. Rather than render an input that silently discards addresses, this
 * sends people to the Belt Builder, which does capture a real request. Swap in
 * a signup form once a provider exists.
 */
export default function Newsletter() {
  return (
    <section className="border-t border-line py-14 sm:py-20" aria-labelledby="newsletter-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="border-plate rounded-plate bg-surface px-6 py-12 text-center sm:px-12">
          <div className="mx-auto max-w-xl">
            <h2 id="newsletter-title" className="text-3xl text-ink sm:text-4xl">
              Design your own belt
            </h2>
            <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-muted">
              Choose the shape, plates, leather and engraving, and add your logo or a sketch. We
              reply with a written price before you pay anything.
            </p>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button href="/build" size="lg">
                Start your design
              </Button>
              <Button href="/contact" variant="secondary" size="lg">
                Ask a question
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
