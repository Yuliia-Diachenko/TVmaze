import { describe, expect, it } from 'vitest'
import { toHttpsUrl } from './safeUrl'

describe('toHttpsUrl', () => {
  it('keeps https URLs', () => {
    expect(toHttpsUrl('https://static.tvmaze.com/a.jpg')).toBe('https://static.tvmaze.com/a.jpg')
  })

  it('upgrades http URLs to https', () => {
    expect(toHttpsUrl('http://static.tvmaze.com/a.jpg')).toBe('https://static.tvmaze.com/a.jpg')
  })

  it('drops other schemes and empty values', () => {
    expect(toHttpsUrl('javascript:alert(1)')).toBeNull()
    expect(toHttpsUrl('data:image/png;base64,AAAA')).toBeNull()
    expect(toHttpsUrl(null)).toBeNull()
    expect(toHttpsUrl(undefined)).toBeNull()
  })
})
