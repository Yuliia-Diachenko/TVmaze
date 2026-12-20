const CARD_COUNT = 8

/** Placeholder cards that keep the page layout stable while shows load. */
export function ShowListSkeleton() {
  return (
    <ul
      aria-hidden="true"
      className="grid grid-cols-2 gap-4 motion-safe:animate-pulse sm:grid-cols-3 lg:grid-cols-4"
    >
      {Array.from({ length: CARD_COUNT }, (_, index) => (
        <li key={index} className="overflow-hidden rounded-xl border border-line bg-surface">
          <div className="aspect-[2/3] bg-line" />
          <div className="flex flex-col gap-2 p-3">
            <div className="h-4 w-3/4 rounded bg-line" />
            <div className="h-3 w-1/2 rounded bg-line" />
          </div>
        </li>
      ))}
    </ul>
  )
}
