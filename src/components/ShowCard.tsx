import type { Show } from '../types/tvmaze'
import { toHttpsUrl } from '../utils/safeUrl'
import { stripHtml } from '../utils/stripHtml'

interface ShowCardProps {
  show: Show
}

export function ShowCard({ show }: ShowCardProps) {
  const year = show.premiered?.slice(0, 4)
  const summary = stripHtml(show.summary)
  const imageUrl = toHttpsUrl(show.image?.medium)
  const pageUrl = toHttpsUrl(show.url)

  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-sm hover:shadow-lg motion-safe:transition motion-safe:hover:-translate-y-1">
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={`${show.name} poster`}
          loading="lazy"
          className="aspect-[2/3] w-full object-cover"
        />
      ) : (
        <div className="flex aspect-[2/3] w-full items-center justify-center bg-page text-sm text-muted">
          No image
        </div>
      )}
      {show.rating.average != null && (
        <p className="absolute top-2 right-2 rounded-full bg-badge px-2 py-0.5 text-sm font-semibold text-on-badge shadow">
          <span className="sr-only">Rating: </span>★ {show.rating.average}
        </p>
      )}
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h2 className="font-semibold">
          {pageUrl ? (
            <a href={pageUrl} target="_blank" rel="noreferrer" className="hover:text-accent hover:underline">
              {show.name}
            </a>
          ) : (
            show.name
          )}
        </h2>
        {year && <p className="text-sm text-muted">{year}</p>}
        {show.genres.length > 0 && (
          <p className="text-xs text-muted">{show.genres.join(', ')}</p>
        )}
        {summary && <p className="line-clamp-3 text-sm">{summary}</p>}
      </div>
    </article>
  )
}
