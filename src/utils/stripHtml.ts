// Closing block tags and <br> separate text visually but add no whitespace to textContent.
const TEXT_BREAKS = /<br\s*\/?>|<\/(p|div|li|h[1-6]|blockquote)>/gi

export function stripHtml(html: string | null): string {
  if (!html) return ''
  const spaced = html.replace(TEXT_BREAKS, (tag) => `${tag} `)
  const doc = new DOMParser().parseFromString(spaced, 'text/html')
  return (doc.body.textContent ?? '').replace(/\s+/g, ' ').trim()
}
