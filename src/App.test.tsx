import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { jsonResponse, makeShow, stubApi } from './test/fixtures'

const japan = { name: 'TV Tokyo', country: { name: 'Japan', code: 'JP' } }
const lost = makeShow({ id: 10, name: 'Lost', genres: ['Drama'] })
const naruto = makeShow({ id: 11, name: 'Naruto', genres: ['Anime'], network: japan })
const friends = makeShow({ id: 12, name: 'Friends', genres: ['Comedy'] })
const girls = makeShow()

const routes = {
  '/shows?page=0': () => jsonResponse([lost, naruto, friends]),
  '/search/shows?q=girls': () => jsonResponse([{ score: 0.9, show: girls }]),
  '/search/shows?q=lost': () => jsonResponse([{ score: 0.9, show: lost }]),
  '/search/shows?q=zzzz': () => jsonResponse([]),
  '/search/people?q=bryan': () =>
    jsonResponse([{ score: 1, person: { id: 5, name: 'Bryan Cranston' } }]),
  '/people/5/castcredits?embed=show': () =>
    jsonResponse([{ _embedded: { show: makeShow({ id: 169, name: 'Breaking Bad' }) } }]),
}

const searchbox = () => screen.getByRole('searchbox', { name: 'Search TV shows' })
const card = (name: string) => screen.findByRole('button', { name })
const cardNames = () => screen.queryAllByRole('heading', { level: 2 }).map((h) => h.textContent)
const setType = (row: number, label: string) =>
  userEvent.selectOptions(screen.getByLabelText(`Criterion ${row} type`), label)

describe('App', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('shows the catalog before typing', async () => {
    stubApi(routes)
    render(<App />)

    await card('Lost')
    expect(cardNames()).toEqual(['Lost', 'Naruto', 'Friends'])
    expect(searchbox()).toHaveFocus()
  })

  it('opens the details of the clicked card without a request, and closes them', async () => {
    const fetchMock = stubApi(routes)
    render(<App />)
    await userEvent.click(await card('Naruto'))

    const dialog = screen.getByRole('dialog', { name: 'Naruto' })
    expect(within(dialog).getByText('TV Tokyo')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(1)

    await userEvent.click(within(dialog).getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await userEvent.click(await card('Friends'))
    expect(screen.getByRole('dialog', { name: 'Friends' })).toBeInTheDocument()
  })

  it('switches the theme and keeps it after a reload', async () => {
    stubApi(routes)
    const { unmount } = render(<App />)
    expect(document.documentElement).toHaveAttribute('data-theme', 'light')

    await userEvent.click(screen.getByRole('button', { name: 'Switch to dark theme' }))
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')

    unmount()
    delete document.documentElement.dataset.theme
    render(<App />)
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    expect(screen.getByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument()
  })

  it('replaces the catalog with results for a name, and restores it when cleared', async () => {
    const fetchMock = stubApi(routes)
    render(<App />)
    await userEvent.type(searchbox(), 'girls')

    await card('Girls')
    expect(cardNames()).toEqual(['Girls'])
    expect(screen.getByText('This Emmy winning series')).toBeInTheDocument()
    expect(screen.getByText('2012')).toBeInTheDocument()
    expect(screen.getByText('★ 6.5')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Load more' })).not.toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(2) // the catalog and one search

    await userEvent.clear(searchbox())
    await card('Lost')
    expect(cardNames()).toEqual(['Lost', 'Naruto', 'Friends'])
  })

  it('shows a message when nothing is found', async () => {
    stubApi(routes)
    render(<App />)
    await userEvent.type(searchbox(), 'zzzz')

    expect(await screen.findByText('No shows found.')).toBeInTheDocument()
    expect(cardNames()).toEqual([])
  })

  it('searches by actor', async () => {
    stubApi(routes)
    render(<App />)
    await setType(1, 'Actor')
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search by actor' }), 'bryan')

    await card('Breaking Bad')
    expect(cardNames()).toEqual(['Breaking Bad'])
  })

  it.each([
    ['Genre', 'Comedy', 'Friends'],
    ['Country', 'Japan', 'Naruto'],
  ])('filters the catalog by %s', async (type, value, expected) => {
    stubApi(routes)
    render(<App />)
    await card('Lost')
    await setType(1, type)
    await userEvent.selectOptions(screen.getByLabelText(type), value)

    await waitFor(() => expect(cardNames()).toEqual([expected]))
    expect(
      screen.getByText('Genre and country checked in 3 catalog shows.'),
    ).toBeInTheDocument()
  })

  it('lists shows that match any criterion once, and drops a removed criterion', async () => {
    stubApi(routes)
    render(<App />)
    await card('Lost')
    await userEvent.type(searchbox(), 'lost')
    await userEvent.click(screen.getByRole('button', { name: 'Add criterion' }))
    await setType(2, 'Genre')
    await userEvent.selectOptions(screen.getByLabelText('Genre'), 'Drama')
    await userEvent.click(screen.getByRole('button', { name: 'Add criterion' }))
    await setType(3, 'Country')
    await userEvent.selectOptions(screen.getByLabelText('Country'), 'Japan')

    // "Lost" matches both the name and the genre.
    await waitFor(() => expect(cardNames()).toEqual(['Lost', 'Naruto']))

    await userEvent.click(screen.getByRole('button', { name: 'Remove criterion 3' }))
    await waitFor(() => expect(cardNames()).toEqual(['Lost']))
  })

  it('keeps search results when the catalog fails and a genre row is still empty', async () => {
    const catalog = vi
      .fn()
      .mockReturnValueOnce(jsonResponse({}, 503))
      .mockReturnValueOnce(jsonResponse([friends]))
    stubApi({ ...routes, '/shows?page=0': catalog })
    render(<App />)
    await userEvent.type(searchbox(), 'girls')
    await card('Girls')
    await userEvent.click(screen.getByRole('button', { name: 'Add criterion' }))
    await setType(2, 'Genre')

    expect(await screen.findByRole('alert')).toHaveTextContent('TVmaze request failed: 503')
    expect(cardNames()).toEqual(['Girls'])

    await userEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByRole('option', { name: 'Comedy' })).toBeInTheDocument()
    expect(cardNames()).toEqual(['Girls'])
  })

  it('loads more country options while the country row is still empty', async () => {
    const korea = { name: 'tvN', country: { name: 'South Korea', code: 'KR' } }
    stubApi({
      ...routes,
      '/shows?page=1': () => jsonResponse([makeShow({ id: 20, network: korea })]),
    })
    render(<App />)
    await userEvent.type(searchbox(), 'girls')
    await card('Girls')
    await userEvent.click(screen.getByRole('button', { name: 'Add criterion' }))
    await setType(2, 'Country')
    expect(screen.getByText(/Options come from the 3 catalog shows/)).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: 'South Korea' })).not.toBeInTheDocument()

    await userEvent.click(await screen.findByRole('button', { name: 'Load more' }))

    expect(await screen.findByRole('option', { name: 'South Korea' })).toBeInTheDocument()
    expect(cardNames()).toEqual(['Girls'])
  })

  it('loads more catalog shows until the last page', async () => {
    stubApi({
      ...routes,
      '/shows?page=1': () => jsonResponse([girls]),
      '/shows?page=2': () => jsonResponse({}, 404),
    })
    render(<App />)

    await userEvent.click(await screen.findByRole('button', { name: 'Load more' }))
    await card('Girls')
    expect(cardNames()).toEqual(['Lost', 'Naruto', 'Friends', 'Girls'])

    await userEvent.click(screen.getByRole('button', { name: 'Load more' }))
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: /load/i })).not.toBeInTheDocument(),
    )
  })

  it('keeps the cards when loading more fails', async () => {
    stubApi({ ...routes, '/shows?page=1': () => jsonResponse({}, 503) })
    render(<App />)
    await userEvent.click(await screen.findByRole('button', { name: 'Load more' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('TVmaze request failed: 503')
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument()
    expect(cardNames()).toEqual(['Lost', 'Naruto', 'Friends'])
  })

  it('retries a failed catalog request', async () => {
    const catalog = vi
      .fn()
      .mockReturnValueOnce(jsonResponse({}, 503))
      .mockReturnValueOnce(jsonResponse([lost]))
    stubApi({ '/shows?page=0': catalog })
    render(<App />)

    expect(await screen.findByRole('alert')).toHaveTextContent('TVmaze request failed: 503')
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }))

    expect(await card('Lost')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('retries a failed search when Retry is clicked', async () => {
    const search = vi
      .fn()
      .mockReturnValueOnce(jsonResponse([], 503))
      .mockReturnValueOnce(jsonResponse([{ score: 0.9, show: girls }]))
    stubApi({ ...routes, '/search/shows?q=girls': search })
    render(<App />)
    await userEvent.type(searchbox(), 'girls')
    expect(await screen.findByRole('alert')).toHaveTextContent('TVmaze request failed: 503')

    await userEvent.click(screen.getByRole('button', { name: 'Retry' }))

    expect(await card('Girls')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
