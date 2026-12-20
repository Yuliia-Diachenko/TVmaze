import type { Show } from '../types/tvmaze'
import { getCountryName } from './criteria'

export interface ShowFact {
  label: string
  value: string
}

// Dates have no time part and parse as UTC, so they must be formatted as UTC too.
const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' })

function formatDate(value: string | null): string | null {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : DATE_FORMAT.format(date)
}

function formatRuntime({ runtime, averageRuntime }: Show): string | null {
  if (runtime) return `${runtime} min`
  return averageRuntime ? `${averageRuntime} min (average)` : null
}

// The optional chaining below is for fields that an API response leaves out.
function formatSchedule({ schedule }: Show): string {
  return [schedule?.days?.join(', '), schedule?.time].filter(Boolean).join(' at ')
}

/** Returns the labelled details of a show. Facts without a value are left out. */
export function getShowFacts(show: Show): ShowFact[] {
  const rating = show.rating?.average
  const facts: [label: string, value: string | null | undefined][] = [
    ['Status', show.status],
    ['Rating', rating == null ? null : `★ ${rating}`],
    ['Type', show.type],
    ['Genres', show.genres?.join(', ')],
    ['Language', show.language],
    ['Premiered', formatDate(show.premiered)],
    ['Ended', formatDate(show.ended)],
    ['Schedule', formatSchedule(show)],
    ['Runtime', formatRuntime(show)],
    ['Network', show.network?.name],
    ['Web channel', show.webChannel?.name],
    ['Country', getCountryName(show)],
  ]
  return facts.flatMap(([label, value]) => {
    const text = value?.trim()
    return text ? [{ label, value: text }] : []
  })
}
