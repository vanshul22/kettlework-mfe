export function clock(ts: number) {
  const d = new Date(ts)
  const p = (n: number, w = 2) => String(n).padStart(w, '0')
  return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}.${p(d.getMilliseconds(), 3)}`
}

export function builtAt(iso?: string) {
  if (!iso) return '–'
  return new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
}

export function host(url: string) {
  try {
    return new URL(url).host
  } catch {
    return url
  }
}

export function errorMessage(err: unknown) {
  const raw = err instanceof Error ? err.message : String(err)
  // Federation runtime codes are noise for a viewer; say what actually happened.
  if (/RUNTIME-008|Failed to load script|Failed to fetch|NetworkError/i.test(raw)) {
    return 'network error: remoteEntry.js could not be fetched'
  }
  return raw.split('\n')[0].slice(0, 120)
}
