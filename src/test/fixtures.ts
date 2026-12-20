import type { SearchResult, Show } from '../types/tvmaze'

export function makeShow(overrides: Partial<Show> = {}): Show {
  return {
    id: 1,
    name: 'Girls',
    url: 'https://www.tvmaze.com/shows/139/girls',
    image: { medium: 'https://example.com/m.jpg', original: 'https://example.com/o.jpg' },
    premiered: '2012-04-15',
    genres: ['Drama', 'Romance'],
    rating: { average: 6.5 },
    summary: '<p>This <b>Emmy</b> winning series</p>',
    ...overrides,
  }
}

export function jsonResponse(body: SearchResult[], status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}
