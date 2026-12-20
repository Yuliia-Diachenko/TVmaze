import { useMemo, useState } from 'react'
import { CriteriaBar } from './components/CriteriaBar'
import { ShowDetails } from './components/ShowDetails'
import { ShowList } from './components/ShowList'
import { ShowListSkeleton } from './components/ShowListSkeleton'
import { ThemeToggle } from './components/ThemeToggle'
import { useCatalog } from './hooks/useCatalog'
import { useDebouncedValue } from './hooks/useDebouncedValue'
import type { SearchQuery } from './hooks/useShowSearch'
import { useShowSearch } from './hooks/useShowSearch'
import type { Show } from './types/tvmaze'
import type { Criterion } from './utils/criteria'
import {
  getCountryOptions,
  getGenreOptions,
  isApiCriterion,
  matchesCatalogCriterion,
  mergeShows,
} from './utils/criteria'

const SEARCH_DEBOUNCE_MS = 400
const INITIAL_CRITERIA: Criterion[] = [{ id: 0, type: 'name', value: '' }]
const BUTTON_CLASS =
  'rounded-full bg-accent px-5 py-2 text-sm font-medium text-on-accent hover:opacity-90 disabled:opacity-60'

function App() {
  const [criteria, setCriteria] = useState(INITIAL_CRITERIA)
  const debouncedCriteria = useDebouncedValue(criteria, SEARCH_DEBOUNCE_MS)
  const catalog = useCatalog()
  const [selectedShow, setSelectedShow] = useState<Show | null>(null)

  const { apiCriteria, catalogCriteria } = useMemo(() => {
    const active = debouncedCriteria.filter(({ value }) => value.trim())
    return {
      apiCriteria: active.filter(isApiCriterion),
      catalogCriteria: active.filter((criterion) => !isApiCriterion(criterion)),
    }
  }, [debouncedCriteria])
  const { state: search, retry: retrySearch } = useShowSearch(apiCriteria as SearchQuery[])

  const genres = useMemo(() => getGenreOptions(catalog.shows), [catalog.shows])
  const countries = useMemo(() => getCountryOptions(catalog.shows), [catalog.shows])

  const isBrowsing = apiCriteria.length === 0 && catalogCriteria.length === 0
  const usesCatalog = isBrowsing || catalogCriteria.length > 0
  const foundShows = search.status === 'success' ? search.shows : null

  const shows = useMemo(() => {
    if (isBrowsing) return catalog.shows
    const fromCatalog = catalog.shows.filter((show) =>
      catalogCriteria.some((criterion) => matchesCatalogCriterion(show, criterion)),
    )
    return mergeShows(foundShows ?? [], fromCatalog)
  }, [isBrowsing, catalog.shows, catalogCriteria, foundShows])

  // The same element lets React skip the cards while the user types.
  const showList = useMemo(() => <ShowList shows={shows} onSelect={setSelectedShow} />, [shows])

  // An empty genre or country row takes its options from the catalog, but does not filter by it.
  const needsCatalog = usesCatalog || !debouncedCriteria.every(isApiCriterion)
  const catalogIsEmpty = catalog.shows.length === 0
  const catalogFailed = needsCatalog && catalogIsEmpty && catalog.status === 'error'
  const searchFailed = search.status === 'error'
  const isLoading =
    search.status === 'loading' || (usesCatalog && catalogIsEmpty && catalog.status === 'loading')

  // A catalog error replaces the results only when the results depend on the catalog.
  const hasError = searchFailed || (catalogFailed && usesCatalog)
  const isReady = !hasError && !isLoading

  const retry = () => {
    if (searchFailed) retrySearch()
    if (catalogFailed) catalog.retry()
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <header className="relative mb-6 text-center">
        <h1 className="text-3xl font-bold sm:text-4xl">TV Show Search</h1>
        <p className="mt-2 text-muted">Find a show by name, actor, genre or country.</p>
        <div className="absolute top-0 right-0">
          <ThemeToggle />
        </div>
      </header>
      <CriteriaBar
        criteria={criteria}
        genres={genres}
        countries={countries}
        catalogSize={catalog.shows.length}
        onChange={setCriteria}
      />

      <section className="mt-6">
        <div role="status" className="mb-4 flex flex-wrap justify-center gap-x-2 text-center text-muted">
          {!hasError && isLoading && <p>Loading…</p>}
          {isReady && <p>{shows.length === 0 ? 'No shows found.' : `Shows: ${shows.length}.`}</p>}
          {isReady && catalogCriteria.length > 0 && (
            <p>Genre and country checked in {catalog.shows.length} catalog shows.</p>
          )}
        </div>
        {hasError && (
          <div className="flex flex-col items-center gap-3 text-center">
            <p role="alert" className="text-danger">
              Something went wrong: {searchFailed ? search.message : catalog.message}
            </p>
            <button type="button" onClick={retry} className={BUTTON_CLASS}>
              Retry
            </button>
          </div>
        )}
        {!hasError && isLoading && <ShowListSkeleton />}
        {isReady && shows.length > 0 && showList}
        {isReady && needsCatalog && catalog.hasMore && (
          <div className="mt-8 flex flex-col items-center gap-3 text-center">
            {catalog.status === 'error' && (
              <p role="alert" className="text-danger">
                Something went wrong: {catalog.message}
              </p>
            )}
            <button
              type="button"
              onClick={catalog.status === 'error' ? catalog.retry : catalog.loadMore}
              disabled={catalog.status === 'loading'}
              className={BUTTON_CLASS}
            >
              {{ loading: 'Loading more…', error: 'Retry', ready: 'Load more' }[catalog.status]}
            </button>
          </div>
        )}
      </section>

      <footer className="mt-10 text-center text-sm text-muted">
        Data from{' '}
        <a href="https://www.tvmaze.com/api" className="underline">
          TVmaze API
        </a>
      </footer>

      {selectedShow && <ShowDetails show={selectedShow} onClose={() => setSelectedShow(null)} />}
    </main>
  )
}

export default App
