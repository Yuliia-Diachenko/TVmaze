import { useCallback, useEffect, useState } from 'react'
import { fetchShowsPage } from '../api/tvmaze'
import type { Show } from '../types/tvmaze'

export interface Catalog {
  /** Shows from all pages loaded so far. They stay available when a later page fails. */
  shows: Show[]
  status: 'loading' | 'ready' | 'error'
  message: string
  hasMore: boolean
  loadMore: () => void
  retry: () => void
}

export function useCatalog(): Catalog {
  const [shows, setShows] = useState<Show[]>([])
  const [status, setStatus] = useState<Catalog['status']>('loading')
  const [message, setMessage] = useState('')
  const [hasMore, setHasMore] = useState(true)
  // A new object starts a new request, also when the page number is the same.
  const [request, setRequest] = useState({ page: 0 })

  useEffect(() => {
    const controller = new AbortController()

    fetchShowsPage(request.page, controller.signal)
      .then((page) => {
        if (controller.signal.aborted) return
        if (page === null) setHasMore(false)
        else setShows((current) => [...current, ...page])
        setStatus('ready')
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setMessage(error instanceof Error ? error.message : 'Unknown error')
        setStatus('error')
      })

    return () => controller.abort()
  }, [request])

  const loadMore = useCallback(() => {
    setStatus('loading')
    setRequest({ page: request.page + 1 })
  }, [request])

  const retry = useCallback(() => {
    setStatus('loading')
    setRequest({ page: request.page })
  }, [request])

  return { shows, status, message, hasMore, loadMore, retry }
}
