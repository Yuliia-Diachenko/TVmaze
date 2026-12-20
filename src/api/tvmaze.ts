import type { CastCredit, PersonSearchResult, SearchResult, Show } from '../types/tvmaze'

const API_BASE = 'https://api.tvmaze.com'

async function request(path: string, signal?: AbortSignal): Promise<Response> {
  return fetch(`${API_BASE}${path}`, { signal })
}

async function readJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    throw new Error(`TVmaze request failed: ${res.status}`)
  }
  return (await res.json()) as T
}

export async function searchShows(query: string, signal?: AbortSignal): Promise<Show[]> {
  const res = await request(`/search/shows?q=${encodeURIComponent(query)}`, signal)
  const data = await readJson<SearchResult[]>(res)
  return data.map((result) => result.show)
}

/** Returns the main-cast shows of the person whose name matches best. */
export async function searchShowsByActor(name: string, signal?: AbortSignal): Promise<Show[]> {
  const peopleRes = await request(`/search/people?q=${encodeURIComponent(name)}`, signal)
  const [bestMatch] = await readJson<PersonSearchResult[]>(peopleRes)
  if (!bestMatch) return []

  const creditsRes = await request(`/people/${bestMatch.person.id}/castcredits?embed=show`, signal)
  const credits = await readJson<CastCredit[]>(creditsRes)
  return credits.map((credit) => credit._embedded.show)
}

/** Returns one page of the show index, or null after the last page. */
export async function fetchShowsPage(page: number, signal?: AbortSignal): Promise<Show[] | null> {
  const res = await request(`/shows?page=${page}`, signal)
  if (res.status === 404) return null
  return readJson<Show[]>(res)
}
