import { afterEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse, makeShow } from '../test/fixtures'
import { searchShows } from './tvmaze'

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
