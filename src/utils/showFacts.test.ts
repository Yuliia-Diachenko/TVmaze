import { describe, expect, it } from 'vitest'
import { makeShow } from '../test/fixtures'
import type { Show } from '../types/tvmaze'
import { getShowFacts } from './showFacts'

const factsOf = (overrides: Partial<Show> = {}) =>
  Object.fromEntries(getShowFacts(makeShow(overrides)).map(({ label, value }) => [label, value]))

describe('getShowFacts', () => {
  it('formats all facts in order', () => {
    const show = makeShow({ webChannel: { name: 'HBO Max', country: null } })
    expect(getShowFacts(show).map(({ label, value }) => `${label}: ${value}`)).toEqual([
      'Status: Ended',
      'Rating: ★ 6.5',
      'Type: Scripted',
      'Genres: Drama, Romance',
      'Language: English',
      'Premiered: 15 April 2012',
      'Ended: 16 April 2017',
      'Schedule: Sunday at 22:00',
      'Runtime: 30 min',
      'Network: HBO',
      'Web channel: HBO Max',
      'Country: United States',
    ])
  })

  it('leaves out null and empty values', () => {
    expect(
      factsOf({
        status: null,
        rating: { average: null },
        type: '',
        genres: [],
        language: '  ',
        premiered: null,
        ended: 'not a date',
        schedule: { time: '', days: [] },
        runtime: 0,
        averageRuntime: null,
        network: null,
        webChannel: null,
      }),
    ).toEqual({})
  })

  it('leaves out fields that are missing from the response', () => {
    expect(getShowFacts({ id: 1, name: 'Girls' } as Show)).toEqual([])
  })

  it('formats a partial schedule', () => {
    expect(factsOf({ schedule: { time: '', days: ['Monday', 'Friday'] } }).Schedule).toBe(
      'Monday, Friday',
    )
    expect(factsOf({ schedule: { time: '21:00', days: [] } }).Schedule).toBe('21:00')
  })

  it('uses the average runtime when there is no runtime', () => {
    expect(factsOf({ runtime: null, averageRuntime: 47 }).Runtime).toBe('47 min (average)')
  })
})
