import { useEffect, useRef, type CSSProperties } from 'react'
import { errorMessage, host } from '../format'
import { loadWithRetry, reload } from '../loader'
import { patchRemote, registry, type RemoteName } from '../registry'
import { useStore } from '../store'

/**
 * A reserved region of the page where one micro frontend is mounted.
 * The slot owns three things: loading it, showing a placeholder while it loads,
 * and containing the damage if it can't be loaded.
 */
export function RemoteSlot({ name, tour }: { name: RemoteName; tour: string }) {
  const r = useStore(registry)[name]
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let cancelled = false
    let unmount: (() => void) | undefined
    const t0 = performance.now()
    patchRemote(name, { status: 'loading', error: undefined })

    loadWithRetry(name)
      .then((mod) => {
        if (cancelled || !ref.current) return
        unmount = mod.mount(ref.current)
        patchRemote(name, { status: 'loaded', ms: Math.round(performance.now() - t0), meta: mod.meta })
      })
      .catch((err) => {
        if (!cancelled) patchRemote(name, { status: 'failed', error: errorMessage(err) })
      })

    return () => {
      cancelled = true
      unmount?.()
    }
    // Re-run when the shell bumps `generation` (retry, or outage switched on/off).
  }, [name, r.generation])

  const stat =
    r.status === 'loaded'
      ? `${r.meta?.framework ?? r.framework} · v${r.meta?.version ?? '?'} · ${r.ms} ms`
      : r.status === 'failed'
        ? 'unreachable'
        : 'loading…'

  return (
    <section
      className="slot"
      data-tour={tour}
      data-status={r.status}
      style={{ '--team': r.color } as CSSProperties}
      aria-label={`${r.label} app`}
    >
      <div className="slot-badge" aria-hidden="true">
        <span className="dot" />
        <b>{r.label}</b>
        <span>{r.team}</span>
        <span>{stat}</span>
      </div>

      {/* The remote renders here. React never puts children in this div. */}
      <div ref={ref} className="slot-body" hidden={r.status !== 'loaded'} />

      {r.status === 'loading' && (
        <div className="slot-skeleton" role="status" aria-label={`Loading ${r.label}`}>
          <div className="sk sk-title" />
          <div className="sk-grid">
            {Array.from({ length: name === 'products' ? 6 : 3 }, (_, i) => (
              <div key={i} className="sk sk-card" />
            ))}
          </div>
          <p className="sk-note">
            {r.attempts > 1 ? `Retrying ${r.label}… ` : `Fetching ${r.label} from `}
            <code>{host(r.entry)}</code>
          </p>
        </div>
      )}

      {r.status === 'failed' && (
        <div className="fallback" role="alert">
          <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
            <circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M12 7v6M12 16.5v.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
          <h3>{r.label} is unavailable</h3>
          <p>
            The shell couldn’t load this app. The rest of the store keeps working, and only this frame is
            affected.
          </p>
          <code className="fallback-detail">
            {host(r.entry)} · {r.error}
          </code>
          <button className="btn" onClick={() => reload(name)}>
            Try again
          </button>
        </div>
      )}
    </section>
  )
}
