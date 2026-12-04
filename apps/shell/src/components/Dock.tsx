import { useState, type CSSProperties } from 'react'
import { bus, clearEvents } from '../bus'
import { builtAt, clock, host } from '../format'
import { setOffline } from '../loader'
import { registry, shellInfo, type RemoteState } from '../registry'
import { useStore } from '../store'
import { ui, type DockTab } from '../ui'
import { Diagram } from './Diagram'

const TABS: { id: DockTab; label: string }[] = [
  { id: 'events', label: 'Events' },
  { id: 'remotes', label: 'Apps' },
  { id: 'diagram', label: 'Map' },
]

const chipColor: Record<string, string> = {
  products: 'var(--products)',
  cart: 'var(--cart)',
  shell: 'var(--shell)',
}

function EventsPanel() {
  const { events } = useStore(bus)
  if (events.length === 0) {
    return (
      <div className="dock-empty">
        <p className="dock-empty-title">No events yet</p>
        <p>Add a product to the cart and watch Products talk to Cart. Every message between apps shows up here.</p>
      </div>
    )
  }
  return (
    <>
      <ol className="events" aria-label="Events between apps">
        {events.map((e) => (
          <li key={e.id} className="event">
            <time>{clock(e.ts)}</time>
            <span className="chip" style={{ '--c': chipColor[e.source] ?? 'var(--muted)' } as CSSProperties}>
              {e.source}
            </span>
            <code className="event-type">{e.type}</code>
            <code className="event-payload">{e.payload ? JSON.stringify(e.payload) : ''}</code>
          </li>
        ))}
      </ol>
      <button className="link-btn clear" onClick={clearEvents}>
        Clear
      </button>
    </>
  )
}

function RemoteCard({ r }: { r: RemoteState }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard?.writeText(r.entry)
    setCopied(true)
    setTimeout(() => setCopied(false), 1200)
  }
  return (
    <article className="rcard" style={{ '--team': r.color } as CSSProperties}>
      <header>
        <span className={`status status-${r.status}`} aria-hidden="true" />
        <h3>{r.label}</h3>
        <span className="chip" style={{ '--c': r.color } as CSSProperties}>
          {r.meta?.framework ?? r.framework}
        </span>
        <span className="rstate">{r.status === 'loaded' ? 'running' : r.status === 'failed' ? 'unreachable' : 'loading'}</span>
      </header>
      <dl>
        <dt>Owner</dt>
        <dd>{r.team}</dd>
        <dt>Version</dt>
        <dd>{r.meta ? `v${r.meta.version} · built ${builtAt(r.meta.builtAt)}` : '–'}</dd>
        <dt>Load time</dt>
        <dd>{r.status === 'loaded' && r.ms !== undefined ? `${r.ms} ms` : '–'}</dd>
        <dt>Shares</dt>
        <dd>{r.meta ? (r.meta.shares.length ? r.meta.shares.join(', ') : 'nothing (its own Vue)') : '–'}</dd>
        <dt>Entry</dt>
        <dd>
          <button className="entry" onClick={copy} title="Copy remoteEntry.js URL">
            <code>{copied ? 'Copied' : r.entry.replace(/^https?:\/\//, '')}</code>
          </button>
        </dd>
      </dl>
      <footer>
        <a className="link-btn" href={r.origin} target="_blank" rel="noreferrer">
          Open on its own ↗
        </a>
        <button
          className={`switch switch-sm ${r.offline ? 'danger' : ''}`}
          role="switch"
          aria-checked={r.offline}
          onClick={() => setOffline(r.name, !r.offline)}
        >
          <span className="switch-track">
            <span className="switch-knob" />
          </span>
          <span>{r.offline ? 'Offline' : 'Take offline'}</span>
        </button>
      </footer>
    </article>
  )
}

function RemotesPanel() {
  const reg = useStore(registry)
  return (
    <div className="rgrid">
      <article className="rcard" style={{ '--team': 'var(--shell)' } as CSSProperties}>
        <header>
          <span className="status status-loaded" aria-hidden="true" />
          <h3>Shell</h3>
          <span className="chip" style={{ '--c': 'var(--shell)' } as CSSProperties}>
            React
          </span>
          <span className="rstate">you are here</span>
        </header>
        <dl>
          <dt>Owner</dt>
          <dd>Platform team</dd>
          <dt>Version</dt>
          <dd>
            v{shellInfo.version} · built {builtAt(shellInfo.builtAt)}
          </dd>
          <dt>Origin</dt>
          <dd>
            <code>{host(location.origin)}</code>
          </dd>
          <dt>Knows</dt>
          <dd>One URL per app. Nothing else.</dd>
        </dl>
      </article>
      <RemoteCard r={reg.products} />
      <RemoteCard r={reg.cart} />
    </div>
  )
}

export function Dock() {
  const { dockOpen, dockTab } = useStore(ui)
  const { events } = useStore(bus)
  const reg = useStore(registry)
  const issues = Object.values(reg).filter((r) => r.status === 'failed').length

  const pick = (tab: DockTab) => ui.set({ dockTab: tab, dockOpen: true })

  return (
    <aside className="dock" data-open={dockOpen} data-tour="dock" aria-label="Inspector">
      <div className="dock-bar">
        <div className="tabs" role="tablist" aria-label="Inspector views">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={dockOpen && dockTab === t.id}
              aria-controls="dock-panel"
              onClick={() => pick(t.id)}
            >
              {t.label}
              {t.id === 'events' && events.length > 0 && <span className="count">{events.length}</span>}
              {t.id === 'remotes' && issues > 0 && <span className="count count-danger">{issues}</span>}
            </button>
          ))}
        </div>
        <span className="dock-hint">Inspector (owned by the shell)</span>
        <button
          className="dock-toggle"
          onClick={() => ui.set({ dockOpen: !dockOpen })}
          aria-expanded={dockOpen}
          aria-label={dockOpen ? 'Collapse inspector' : 'Expand inspector'}
        >
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" data-open={dockOpen}>
            <path d="M3 10l5-5 5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      {dockOpen && (
        <div className="dock-body" id="dock-panel" role="tabpanel" aria-labelledby={`tab-${dockTab}`}>
          {dockTab === 'events' && <EventsPanel />}
          {dockTab === 'remotes' && <RemotesPanel />}
          {dockTab === 'diagram' && (
            <div className="dock-diagram">
              <Diagram tone="dark" />
              <p className="dock-note">
                Dots are real events. Add a product to see one travel from Products to Cart, then to the shell.
              </p>
            </div>
          )}
        </div>
      )}
    </aside>
  )
}

