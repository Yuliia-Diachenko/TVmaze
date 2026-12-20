// Only https URLs are rendered; http is upgraded to avoid mixed content, anything else is dropped.
export function toHttpsUrl(url: string | null | undefined): string | null {
  if (!url) return null
  if (url.startsWith('https://')) return url
  if (url.startsWith('http://')) return `https://${url.slice('http://'.length)}`
  return null
}
