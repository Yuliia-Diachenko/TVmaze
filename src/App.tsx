import { useState } from 'react'
import { SearchBar } from './components/SearchBar'
import { ShowList } from './components/ShowList'
import { useDebouncedValue } from './hooks/useDebouncedValue'
import { useShowSearch } from './hooks/useShowSearch'

const SEARCH_DEBOUNCE_MS = 400

function App() {
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebouncedValue(query, SEARCH_DEBOUNCE_MS)
  const { state, retry } = useShowSearch(debouncedQuery)

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-4 text-3xl font-bold">TV Show Search</h1>
      <SearchBar value={query} onChange={setQuery} />

      <section className="mt-6" aria-live="polite">
        {state.status === 'idle' && (
          <p className="text-gray-500">Type a show name to start searching.</p>
        )}
        {state.status === 'loading' && <p className="text-gray-500">Loading…</p>}
        {state.status === 'error' && (
          <div className="flex items-center gap-3">
            <p role="alert" className="text-red-600">
              Something went wrong: {state.message}
            </p>
            <button
              type="button"
              onClick={retry}
              className="rounded-md border border-gray-300 px-3 py-1 text-sm hover:bg-gray-100"
            >
              Retry
            </button>
          </div>
        )}
        {state.status === 'success' &&
          (state.shows.length === 0 ? (
            <p className="text-gray-500">No shows found.</p>
          ) : (
            <ShowList shows={state.shows} />
          ))}
      </section>

      <footer className="mt-10 text-xs text-gray-400">
        Data from{' '}
        <a href="https://www.tvmaze.com/api" className="underline">
          TVmaze API
        </a>
      </footer>
    </main>
  )
}

export default App
