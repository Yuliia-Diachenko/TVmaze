import type { SearchResult, Show } from '../types/tvmaze'

const API_BASE = 'https://api.tvmaze.com'

export async function searchShows(query: string, signal?: AbortSignal): Promise<Show[]> {
  const url = `${API_BASE}/search/shows?q=${encodeURIComponent(query)}`
  const res = await fetch(url, { signal })
  if (!res.ok) {
    throw new Error(`TVmaze request failed: ${res.status}`)
  }
  const data = (await res.json()) as SearchResult[]
  return data.map((result) => result.show)
}
