import { useCallback, useEffect, useRef, useState } from 'react'
import type { Theme } from '../utils/theme'
import {
  applyTheme,
  getInitialTheme,
  getStoredTheme,
  getSystemThemeQuery,
  storeTheme,
} from '../utils/theme'

export function useTheme(): { theme: Theme; toggle: () => void } {
  const [theme, setTheme] = useState(getInitialTheme)
  // Also covers a choice that could not be stored.
  const hasChosen = useRef(false)

  useEffect(() => applyTheme(theme), [theme])

  // Follow the system theme until the user makes a choice.
  useEffect(() => {
    const query = getSystemThemeQuery()
    const onChange = (event: MediaQueryListEvent) => {
      if (hasChosen.current || getStoredTheme()) return
      setTheme(event.matches ? 'dark' : 'light')
    }
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  const toggle = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark'
    hasChosen.current = true
    storeTheme(next)
    setTheme(next)
  }, [theme])

  return { theme, toggle }
}
