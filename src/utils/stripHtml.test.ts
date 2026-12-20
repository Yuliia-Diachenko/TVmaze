import { describe, expect, it } from 'vitest'
import { stripHtml } from './stripHtml'

describe('stripHtml', () => {
  it('removes tags and keeps text', () => {
    expect(stripHtml('<p>This <b>Emmy</b> winning series</p>')).toBe('This Emmy winning series')
  })

  it('returns an empty string for null', () => {
    expect(stripHtml(null)).toBe('')
  })

  it('does not execute or keep markup', () => {
    expect(stripHtml('<img src=x onerror="alert(1)">Hi')).toBe('Hi')
  })
})

describe('stripHtml paragraph spacing', () => {
  it('keeps a space between paragraphs and after line breaks', () => {
    expect(stripHtml('<p>Hannah is a writer.</p><p>She lives in NYC.</p>')).toBe(
      'Hannah is a writer. She lives in NYC.',
    )
    expect(stripHtml('Line one<br>Line two<br/>Line three')).toBe('Line one Line two Line three')
  })
})
