/** Placeholder with the same shape as a product card, so nothing jumps when it loads. */
export default function CardSkeleton() {
  return (
    <div aria-hidden="true" className="animate-pulse">
      <div className="aspect-[4/3] rounded-plate bg-line/70" />
      <div className="mt-4 h-3.5 w-11/12 rounded-plate bg-line/70" />
      <div className="mt-2 h-3.5 w-2/3 rounded-plate bg-line/70" />
      <div className="mt-3 h-4 w-16 rounded-plate bg-line/70" />
    </div>
  );
}
