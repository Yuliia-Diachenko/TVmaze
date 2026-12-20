import { useCallback, useEffect, useState } from 'react'
import { searchShows } from '../api/tvmaze'
import type { Show } from '../types/tvmaze'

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

export function useShowSearch(query: string): ShowSearch {
  const trimmed = query.trim()
  const [attempt, setAttempt] = useState(0)
  const [settled, setSettled] = useState<Settled | null>(null)

  // Each query change or retry starts a new request: drop the previous result
  // during render so that it is never shown as the answer to the new request.
  const requestKey = `${attempt}:${trimmed}`
  const [activeKey, setActiveKey] = useState(requestKey)
  if (activeKey !== requestKey) {
    setActiveKey(requestKey)
    setSettled(null)
  }

  useEffect(() => {
    if (!trimmed) return

    const controller = new AbortController()

    searchShows(trimmed, controller.signal)
      .then((shows) => {
        if (controller.signal.aborted) return
        setSettled({ status: 'success', shows })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        const message = error instanceof Error ? error.message : 'Unknown error'
        setSettled({ status: 'error', message })
      })

    return () => controller.abort()
  }, [trimmed, attempt])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])

  let state: SearchState
  if (!trimmed) state = { status: 'idle' }
  else if (settled === null) state = { status: 'loading' }
  else state = settled

  return { state, retry }
}
