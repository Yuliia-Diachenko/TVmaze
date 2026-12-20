export interface ShowImage {
  medium: string
  original: string
}

export interface Show {
  id: number
  name: string
  url: string
  image: ShowImage | null
  premiered: string | null
  genres: string[]
  rating: { average: number | null }
  summary: string | null
}

export interface SearchResult {
  score: number
  show: Show
}
