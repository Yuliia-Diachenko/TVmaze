import { useEffect, useId, useRef } from 'react'
import type { Show } from '../types/tvmaze'
import { toHttpsUrl } from '../utils/safeUrl'
import { getShowFacts } from '../utils/showFacts'
import { stripHtml } from '../utils/stripHtml'

interface ShowDetailsProps {
  show: Show
  onClose: () => void
}

/** A modal dialog. The browser closes it on Esc, keeps focus in it and restores focus after it. */
export function ShowDetails({ show, onClose }: ShowDetailsProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const pressedBackdrop = useRef(false)
  const titleId = useId()

  const facts = getShowFacts(show)
  const summary = stripHtml(show.summary)
  const imageUrl = toHttpsUrl(show.image?.medium)
  const pageUrl = toHttpsUrl(show.url)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  const close = () => dialogRef.current?.close()

  return (
    // The content covers the whole dialog, so only backdrop events target the dialog itself.
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onPointerDown={(e) => {
        pressedBackdrop.current = e.target === e.currentTarget
      }}
      onClick={(e) => {
        // A text selection that ends on the backdrop also clicks it, but does not start there.
        if (pressedBackdrop.current && e.target === e.currentTarget) close()
      }}
      className="m-auto max-h-none w-[calc(100%-2rem)] max-w-3xl overflow-visible bg-transparent text-ink backdrop:bg-black/60"
    >
      <div className="flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-lg">
        <header className="flex items-start justify-between gap-3 border-b border-line p-4">
          <h2 id={titleId} className="min-w-0 text-xl font-bold wrap-anywhere sm:text-2xl">
            {show.name}
          </h2>
          <button
            type="button"
            aria-label="Close"
            title="Close"
            onClick={close}
            className="size-10 shrink-0 rounded-full text-2xl leading-none text-muted hover:bg-page hover:text-ink"
          >
            ×
          </button>
        </header>
        <div className="flex flex-col gap-4 overflow-y-auto p-4 sm:flex-row sm:gap-6">
          {imageUrl && (
            <img
              src={imageUrl}
              alt={`${show.name} poster`}
              className="aspect-[2/3] w-36 shrink-0 self-center rounded-lg object-cover sm:w-52 sm:self-start"
            />
          )}
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            {facts.length > 0 && (
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
                {facts.map(({ label, value }) => (
                  <div key={label} className="col-span-2 grid grid-cols-subgrid">
                    <dt className="text-muted">{label}</dt>
                    <dd className="font-medium wrap-anywhere">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {summary && <p className="wrap-anywhere">{summary}</p>}
            {pageUrl && (
              <a
                href={pageUrl}
                target="_blank"
                rel="noreferrer"
                className="self-start text-sm font-medium text-accent underline"
              >
                View on TVmaze
              </a>
            )}
          </div>
        </div>
      </div>
    </dialog>
  )
}
