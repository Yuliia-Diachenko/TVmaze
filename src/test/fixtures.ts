import { vi } from 'vitest'
import type { Show } from '../types/tvmaze'

export function makeShow(overrides: Partial<Show> = {}): Show {
  return {
    id: 1,
    name: 'Girls',
    url: 'https://www.tvmaze.com/shows/139/girls',
    image: { medium: 'https://example.com/m.jpg', original: 'https://example.com/o.jpg' },
    type: 'Scripted',
    language: 'English',
    status: 'Ended',
    premiered: '2012-04-15',
    ended: '2017-04-16',
    runtime: 30,
    averageRuntime: 31,
    schedule: { time: '22:00', days: ['Sunday'] },
    genres: ['Drama', 'Romance'],
    rating: { average: 6.5 },
    summary: '<p>This <b>Emmy</b> winning series</p>',
    network: { name: 'HBO', country: { name: 'United States', code: 'US' } },
    webChannel: null,
    ...overrides,
  }
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

type Handler = () => Response | Promise<Response>

/** Stubs fetch. Keys are API paths with the query string, e.g. "/shows?page=0". */
export function stubApi(routes: Record<string, Handler>) {
  const fetchMock = vi.fn(async (url: string) => {
    const handler = routes[url.replace('https://api.tvmaze.com', '')]
    if (!handler) throw new Error(`Unexpected request: ${url}`)
    return handler()
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}
