import Link from 'next/link';

interface Props {
  page: number;
  totalPages: number;
  /** Real pages: each number is a link that search engines and customers can open. */
  hrefFor?: (page: number) => string;
  /** Filtered results exist only in this browser, so they page with buttons. */
  onPage?: (page: number) => void;
}

const STEP =
  'border-plate rounded-plate px-4 py-2.5 font-body text-sm font-semibold text-ink transition-colors hover:border-primary hover:text-link';
const NUMBER =
  'grid h-11 w-11 place-items-center rounded-plate font-body text-sm tabular-nums transition-colors';
const OTHER = 'border border-subtle/25 text-ink hover:border-primary hover:text-link';

/**
 * Page numbers used to be buttons only. Search engines do not press buttons,
 * so every belt after the first twelve in a collection was unreachable from it.
 */
export default function Pagination({ page, totalPages, hrefFor, onPage }: Props) {
  if (totalPages <= 1) return null;

  const go = (n: number, label: string, className: string, aria?: string) =>
    hrefFor ? (
      <Link href={hrefFor(n)} aria-label={aria} className={className}>
        {label}
      </Link>
    ) : (
      <button type="button" onClick={() => onPage?.(n)} aria-label={aria} className={className}>
        {label}
      </button>
    );

  return (
    <nav aria-label="Pages" className="mt-14 flex flex-wrap items-center justify-center gap-2">
      {page > 1 && go(page - 1, 'Previous', STEP)}

      <ul className="flex items-center gap-1">
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
          <li key={n}>
            {n === page ? (
              <span aria-current="page" className={`${NUMBER} bg-primary text-on-primary`}>
                {n}
              </span>
            ) : (
              go(n, String(n), `${NUMBER} ${OTHER}`, `Page ${n}`)
            )}
          </li>
        ))}
      </ul>

      {page < totalPages && go(page + 1, 'Next', STEP)}
    </nav>
  );
}
