import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse, makeShow } from '../test/fixtures'
import { useShowSearch } from './useShowSearch'

const pending = () => new Promise<Response>(() => {})

describe('useShowSearch', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('shows loading, not the old error, when returning to an earlier query', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse([], 500)) // "girls" fails
      .mockImplementationOnce(pending) // "girlsx" never settles
      .mockImplementationOnce(pending) // "girls" again, still in flight
    vi.stubGlobal('fetch', fetchMock)

    const { result, rerender } = renderHook(({ q }) => useShowSearch([{ type: 'name', value: q }]), {
      initialProps: { q: 'girls' },
    })
    await waitFor(() => expect(result.current.state.status).toBe('error'))

    rerender({ q: 'girlsx' })
    expect(result.current.state.status).toBe('loading')

    rerender({ q: 'girls' })
    expect(result.current.state.status).toBe('loading')
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  it('retries the same query after an error', async () => {
    const show = makeShow()
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse([], 503))
      .mockResolvedValueOnce(jsonResponse([{ score: 1, show }]))
    vi.stubGlobal('fetch', fetchMock)

    const { result } = renderHook(() => useShowSearch([{ type: 'name', value: 'girls' }]))
    await waitFor(() => expect(result.current.state.status).toBe('error'))

    act(() => result.current.retry())
    expect(result.current.state.status).toBe('loading')

    await waitFor(() =>
      expect(result.current.state).toEqual({ status: 'success', shows: [show] }),
    )
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
})
