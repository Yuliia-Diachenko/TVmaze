import type { Show } from '../types/tvmaze'

export type CriterionType = 'name' | 'actor' | 'genre' | 'country'

export interface Criterion {
  id: number
  type: CriterionType
  value: string
}

/** The API searches by name and actor only. Genre and country filter the loaded catalog. */
export function isApiCriterion(criterion: Criterion): boolean {
  return criterion.type === 'name' || criterion.type === 'actor'
}

export function getCountryName(show: Show): string | null {
  return show.network?.country?.name ?? show.webChannel?.country?.name ?? null
}

/** Matches a show against one genre or country criterion. */
export function matchesCatalogCriterion(show: Show, criterion: Criterion): boolean {
  if (criterion.type === 'genre') return show.genres.includes(criterion.value)
  if (criterion.type === 'country') return getCountryName(show) === criterion.value
  return false
}

/** Joins lists in order and keeps the first copy of each show. */
export function mergeShows(...lists: Show[][]): Show[] {
  const byId = new Map<number, Show>()
  for (const show of lists.flat()) {
    if (!byId.has(show.id)) byId.set(show.id, show)
  }
  return [...byId.values()]
}

export function getGenreOptions(shows: Show[]): string[] {
  return [...new Set(shows.flatMap((show) => show.genres))].sort()
}

export function getCountryOptions(shows: Show[]): string[] {
  const names = shows.map(getCountryName).filter((name) => name !== null)
  return [...new Set(names)].sort()
}
