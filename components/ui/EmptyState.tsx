import Button from './Button';

interface Props {
  title: string;
  body: string;
  ctaLabel?: string;
  ctaHref?: string;
  /** A second way on, where there are two sensible ones. */
  altLabel?: string;
  altHref?: string;
  className?: string;
}

/**
 * Honest empty state.
 *
 * Used wherever a route exists ahead of its inventory. It says plainly that
 * nothing is listed yet and routes the visitor to the thing that DOES work
 * (the Belt Builder), rather than showing a fake grid or a dead end.
 */
export default function EmptyState({
  title,
  body,
  ctaLabel = 'Build your belt',
  ctaHref = '/build',
  altLabel,
  altHref,
  className = '',
}: Props) {
  return (
    <div
      className={`border-plate flex flex-col items-center rounded-plate bg-surface px-6 py-14 text-center ${className}`}
    >
      <span aria-hidden="true" className="mb-5 block h-px w-16 bg-plated" />
      <h2 className="text-xl text-ink">{title}</h2>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">{body}</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button href={ctaHref} variant={altHref ? 'primary' : 'secondary'}>
          {ctaLabel}
        </Button>
        {altLabel && altHref && (
          <Button href={altHref} variant="secondary">
            {altLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
