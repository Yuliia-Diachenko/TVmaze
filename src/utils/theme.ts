export type Theme = 'light' | 'dark'

// The inline script in index.html uses the same key and the same rules.
const STORAGE_KEY = 'theme'

export function getSystemThemeQuery(): MediaQueryList {
  return window.matchMedia('(prefers-color-scheme: dark)')
}

/** Returns the theme that the user chose before, or null. */
export function getStoredTheme(): Theme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    return null // The browser blocks storage.
  }
}

export function storeTheme(theme: Theme): void {
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // The browser blocks storage: the choice lasts until the page reloads.
  }
}

export function getInitialTheme(): Theme {
  return getStoredTheme() ?? (getSystemThemeQuery().matches ? 'dark' : 'light')
}

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme
}
