import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mockSystemTheme } from '../test/systemTheme'
import { useTheme } from './useTheme'

describe('useTheme', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it.each(['light', 'dark'] as const)('starts with the %s system theme', (theme) => {
    mockSystemTheme(theme)
    const { result } = renderHook(() => useTheme())

    expect(result.current.theme).toBe(theme)
    expect(document.documentElement).toHaveAttribute('data-theme', theme)
    expect(localStorage.getItem('theme')).toBeNull()
  })

  it('prefers the stored choice to the system theme', () => {
    mockSystemTheme('dark')
    localStorage.setItem('theme', 'light')

    expect(renderHook(() => useTheme()).result.current.theme).toBe('light')
  })

  it('ignores an unknown stored value', () => {
    mockSystemTheme('dark')
    localStorage.setItem('theme', 'blue')

    expect(renderHook(() => useTheme()).result.current.theme).toBe('dark')
  })

  it('stores the last choice', () => {
    const { result } = renderHook(() => useTheme())

    act(() => result.current.toggle())
    expect(localStorage.getItem('theme')).toBe('dark')

    act(() => result.current.toggle())
    expect(localStorage.getItem('theme')).toBe('light')
  })

  it('follows the system theme only until the user makes a choice', () => {
    const setSystemTheme = mockSystemTheme('light')
    const { result } = renderHook(() => useTheme())

    act(() => setSystemTheme('dark'))
    expect(result.current.theme).toBe('dark')

    act(() => result.current.toggle())
    act(() => setSystemTheme('light'))
    act(() => setSystemTheme('dark'))
    expect(result.current.theme).toBe('light')
  })

  it('works when the browser blocks storage', () => {
    const blocked = () => {
      throw new DOMException('blocked', 'SecurityError')
    }
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked)
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked)
    const setSystemTheme = mockSystemTheme('light')
    const { result } = renderHook(() => useTheme())

    act(() => result.current.toggle())
    act(() => setSystemTheme('light'))
    expect(result.current.theme).toBe('dark')
  })
})
