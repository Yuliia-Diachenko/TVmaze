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
    <article className="flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white">
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={`${show.name} poster`}
          loading="lazy"
          className="aspect-[2/3] w-full object-cover"
        />
      ) : (
        <div className="flex aspect-[2/3] w-full items-center justify-center bg-gray-100 text-sm text-gray-400">
          No image
        </div>
      )}
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h2 className="font-semibold">
          {pageUrl ? (
            <a href={pageUrl} target="_blank" rel="noreferrer" className="hover:underline">
              {show.name}
            </a>
          ) : (
            show.name
          )}
        </h2>
        <p className="text-sm text-gray-500">
          {[year, show.rating.average != null ? `★ ${show.rating.average}` : null]
            .filter(Boolean)
            .join(' · ')}
        </p>
        {show.genres.length > 0 && (
          <p className="text-xs text-gray-500">{show.genres.join(', ')}</p>
        )}
        {summary && <p className="line-clamp-3 text-sm text-gray-700">{summary}</p>}
      </div>
    </article>
  )
}
