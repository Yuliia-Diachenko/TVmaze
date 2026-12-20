import { useCallback, useEffect, useState } from 'react'
import { searchShows, searchShowsByActor } from '../api/tvmaze'
import type { Show } from '../types/tvmaze'
import { mergeShows } from '../utils/criteria'

export interface SearchQuery {
  type: 'name' | 'actor'
  value: string
}

export type SearchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; shows: Show[] }
  | { status: 'error'; message: string }

type Settled =
  | { status: 'success'; shows: Show[] }
  | { status: 'error'; message: string }

export interface ShowSearch {
  state: SearchState
  retry: () => void
}

/** Runs all queries in parallel and returns the shows that match any of them. */
export function useShowSearch(queries: SearchQuery[]): ShowSearch {
  const active = queries
    .map(({ type, value }) => ({ type, value: value.trim() }))
    .filter(({ value }) => value)
  // A string key, so that a new array with the same queries does not refetch.
  const queriesKey = JSON.stringify(active)
  const [attempt, setAttempt] = useState(0)
  const [settled, setSettled] = useState<Settled | null>(null)

  // Each query change or retry starts a new request: drop the previous result
  // during render so that it is never shown as the answer to the new request.
  const requestKey = `${attempt}:${queriesKey}`
  const [activeKey, setActiveKey] = useState(requestKey)
  if (activeKey !== requestKey) {
    setActiveKey(requestKey)
    setSettled(null)
  }

  useEffect(() => {
    const current = JSON.parse(queriesKey) as SearchQuery[]
    if (current.length === 0) return

    const controller = new AbortController()

    Promise.all(
      current.map(({ type, value }) =>
        type === 'actor'
          ? searchShowsByActor(value, controller.signal)
          : searchShows(value, controller.signal),
      ),
    )
      .then((lists) => {
        if (controller.signal.aborted) return
        setSettled({ status: 'success', shows: mergeShows(...lists) })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        const message = error instanceof Error ? error.message : 'Unknown error'
        setSettled({ status: 'error', message })
      })

    return () => controller.abort()
  }, [queriesKey, attempt])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])

  let state: SearchState
  if (active.length === 0) state = { status: 'idle' }
  else if (settled === null) state = { status: 'loading' }
  else state = settled

  return { state, retry }
}
