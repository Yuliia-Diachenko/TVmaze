import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { jsonResponse, makeShow } from './test/fixtures'

describe('App', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('shows the idle hint before typing', () => {
    render(<App />)
    expect(screen.getByText('Type a show name to start searching.')).toBeInTheDocument()
  })

  it('renders show cards for a query', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse([{ score: 0.9, show: makeShow() }]))
    vi.stubGlobal('fetch', fetchMock)

    render(<App />)
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search TV shows' }), 'girls')

    expect(await screen.findByRole('link', { name: 'Girls' })).toBeInTheDocument()
    expect(screen.getByText('This Emmy winning series')).toBeInTheDocument()
    expect(screen.getByText('2012 · ★ 6.5')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('shows a message when nothing is found', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse([])))

    render(<App />)
    await userEvent.type(screen.getByRole('searchbox'), 'zzzz')

    expect(await screen.findByText('No shows found.')).toBeInTheDocument()
  })

  it('shows an error when the request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse([], 503)))

    render(<App />)
    await userEvent.type(screen.getByRole('searchbox'), 'girls')

    expect(await screen.findByRole('alert')).toHaveTextContent('TVmaze request failed: 503')
  })

  it('retries a failed search when Retry is clicked', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(jsonResponse([], 503))
        .mockResolvedValueOnce(jsonResponse([{ score: 0.9, show: makeShow() }])),
    )

    render(<App />)
    await userEvent.type(screen.getByRole('searchbox'), 'girls')
    await screen.findByRole('alert')

    await userEvent.click(screen.getByRole('button', { name: 'Retry' }))

    expect(await screen.findByRole('link', { name: 'Girls' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
