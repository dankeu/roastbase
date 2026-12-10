// Results should read like a human wrote them: no em/en dashes.
export function humanize(s: string | null | undefined): string {
  return (s ?? '')
    .replace(/(\d)\s*[–—]\s*(\d)/g, '$1-$2')
    .replace(/\s*[—–]\s*(?=[.,!?;:)]|$)/g, '')
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/,\s*,/g, ',')
}
