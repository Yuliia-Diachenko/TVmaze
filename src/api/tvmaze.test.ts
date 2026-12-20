import { afterEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse, makeShow, stubApi } from '../test/fixtures'
import { fetchShowsPage, searchShows, searchShowsByActor } from './tvmaze'

describe('searchShows', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('requests the search endpoint with an encoded query and returns shows', async () => {
    const show = makeShow()
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse([{ score: 0.9, show }]))
    vi.stubGlobal('fetch', fetchMock)

    const result = await searchShows('dr. who & co')

    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.tvmaze.com/search/shows?q=dr.%20who%20%26%20co',
      expect.objectContaining({ signal: undefined }),
    )
    expect(result).toEqual([show])
  })

  it('throws when the response is not ok', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse([], 500)))

    await expect(searchShows('girls')).rejects.toThrow('TVmaze request failed: 500')
  })
})

describe('searchShowsByActor', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns the shows of the best matching person', async () => {
    const show = makeShow()
    stubApi({
      '/search/people?q=bryan%20cranston': () =>
        jsonResponse([
          { score: 1, person: { id: 14245, name: 'Bryan Cranston' } },
          { score: 0.3, person: { id: 445306, name: 'Ryan Bronston' } },
        ]),
      '/people/14245/castcredits?embed=show': () => jsonResponse([{ _embedded: { show } }]),
    })

    expect(await searchShowsByActor('bryan cranston')).toEqual([show])
  })

  it('returns no shows when no person matches', async () => {
    const fetchMock = stubApi({ '/search/people?q=zzzz': () => jsonResponse([]) })

    expect(await searchShowsByActor('zzzz')).toEqual([])
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})

describe('fetchShowsPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns the shows of a page, and null after the last page', async () => {
    const show = makeShow()
    stubApi({
      '/shows?page=0': () => jsonResponse([show]),
      '/shows?page=1': () => jsonResponse({}, 404),
    })

    expect(await fetchShowsPage(0)).toEqual([show])
    expect(await fetchShowsPage(1)).toBeNull()
  })

  it('throws on other HTTP errors', async () => {
    stubApi({ '/shows?page=0': () => jsonResponse({}, 429) })

    await expect(fetchShowsPage(0)).rejects.toThrow('TVmaze request failed: 429')
  })
})
