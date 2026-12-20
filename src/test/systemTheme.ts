import type { Theme } from '../utils/theme'

/** jsdom has no matchMedia. Returns a function that changes the system theme. */
export function mockSystemTheme(initial: Theme): (theme: Theme) => void {
  const query = Object.assign(new EventTarget(), { matches: initial === 'dark' })
  window.matchMedia = () => query as unknown as MediaQueryList

  return (theme) => {
    query.matches = theme === 'dark'
    query.dispatchEvent(Object.assign(new Event('change'), { matches: query.matches }))
  }
}
