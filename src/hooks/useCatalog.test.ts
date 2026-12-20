import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse, makeShow, stubApi } from '../test/fixtures'
import { useCatalog } from './useCatalog'

const ids = (shows: { id: number }[]) => shows.map((show) => show.id)

describe('useCatalog', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('appends pages until the API returns 404', async () => {
    stubApi({
      '/shows?page=0': () => jsonResponse([makeShow({ id: 1 })]),
      '/shows?page=1': () => jsonResponse([makeShow({ id: 2 })]),
      '/shows?page=2': () => jsonResponse({}, 404),
    })
    const { result } = renderHook(() => useCatalog())
    await waitFor(() => expect(result.current.status).toBe('ready'))

    act(() => result.current.loadMore())
    await waitFor(() => expect(ids(result.current.shows)).toEqual([1, 2]))
    expect(result.current.hasMore).toBe(true)

    act(() => result.current.loadMore())
    await waitFor(() => expect(result.current.hasMore).toBe(false))
    expect(ids(result.current.shows)).toEqual([1, 2])
  })

  it('keeps loaded shows when a page fails and retries the same page', async () => {
    const secondPage = vi
      .fn()
      .mockReturnValueOnce(jsonResponse({}, 503))
      .mockReturnValueOnce(jsonResponse([makeShow({ id: 2 })]))
    stubApi({
      '/shows?page=0': () => jsonResponse([makeShow({ id: 1 })]),
      '/shows?page=1': secondPage,
    })
    const { result } = renderHook(() => useCatalog())
    await waitFor(() => expect(result.current.status).toBe('ready'))

    act(() => result.current.loadMore())
    await waitFor(() => expect(result.current.status).toBe('error'))
    expect(ids(result.current.shows)).toEqual([1])

    act(() => result.current.retry())
    await waitFor(() => expect(ids(result.current.shows)).toEqual([1, 2]))
  })
})
