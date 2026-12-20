import { describe, expect, it } from 'vitest'
import { makeShow } from '../test/fixtures'
import {
  getCountryName,
  getCountryOptions,
  getGenreOptions,
  matchesCatalogCriterion,
  mergeShows,
} from './criteria'

const japan = { name: 'Japan', code: 'JP' }
const onWeb = makeShow({ id: 2, genres: ['Anime'], network: null, webChannel: { name: 'W', country: japan } })
const global = makeShow({ id: 3, genres: [], network: null, webChannel: { name: 'Netflix', country: null } })

describe('criteria', () => {
  it('takes the country from the network, then from the web channel', () => {
    expect(getCountryName(makeShow())).toBe('United States')
    expect(getCountryName(onWeb)).toBe('Japan')
    expect(getCountryName(global)).toBeNull()
  })

  it('matches genre and country exactly', () => {
    expect(matchesCatalogCriterion(onWeb, { id: 0, type: 'genre', value: 'Anime' })).toBe(true)
    expect(matchesCatalogCriterion(onWeb, { id: 0, type: 'genre', value: 'Drama' })).toBe(false)
    expect(matchesCatalogCriterion(onWeb, { id: 0, type: 'country', value: 'Japan' })).toBe(true)
    expect(matchesCatalogCriterion(global, { id: 0, type: 'country', value: 'Japan' })).toBe(false)
  })

  it('merges lists without duplicates and keeps the order', () => {
    expect(mergeShows([onWeb], [makeShow(), onWeb]).map((show) => show.id)).toEqual([2, 1])
  })

  it('lists sorted unique options', () => {
    const shows = [onWeb, global, makeShow(), makeShow({ id: 4 })]
    expect(getGenreOptions(shows)).toEqual(['Anime', 'Drama', 'Romance'])
    expect(getCountryOptions(shows)).toEqual(['Japan', 'United States'])
  })
})
