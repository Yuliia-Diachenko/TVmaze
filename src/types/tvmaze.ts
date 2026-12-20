export interface ShowImage {
  medium: string
  original: string
}

export interface Country {
  name: string
  code: string
}

/** A TV network or a web channel. Global web channels have no country. */
export interface Channel {
  name: string
  country: Country | null
}

export interface Schedule {
  /** Empty when the time is not known. */
  time: string
  days: string[]
}

export interface Show {
  id: number
  name: string
  url: string
  image: ShowImage | null
  type: string | null
  language: string | null
  status: string | null
  premiered: string | null
  ended: string | null
  runtime: number | null
  averageRuntime: number | null
  schedule: Schedule
  genres: string[]
  rating: { average: number | null }
  summary: string | null
  network: Channel | null
  webChannel: Channel | null
}

export interface SearchResult {
  score: number
  show: Show
}

export interface PersonSearchResult {
  score: number
  person: { id: number; name: string }
}

export interface CastCredit {
  _embedded: { show: Show }
}
