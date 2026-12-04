import { useEffect, useRef } from 'react'
import { bus } from '../bus'
import { registry } from '../registry'
import { useStore } from '../store'
import { go, ui } from '../ui'

function Kettle() {
  return (
    <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="currentColor" />
      <path
        d="M9 23v-7q0-6 7-6t7 6v7z M23 15l4-4 1.2 1.2-3.2 4.3"
        fill="none"
        stroke="var(--logo-fg)"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** Turning X-ray on also opens the inspector, except on phones where it would cover the store. */
function toggleXray() {
  ui.set((s) => ({
    ...s,
    xray: !s.xray,
    dockOpen: !s.xray && window.innerWidth >= 760 ? true : s.dockOpen,
  }))
}

export function Header({ onTour }: { onTour: () => void }) {
  const { xray, route } = useStore(ui)
  const { cartCount } = useStore(bus)
  const cart = useStore(registry).cart
  const badge = useRef<HTMLSpanElement>(null)
  const display = cart.status === 'loaded' ? String(cartCount) : '–'

  // Replay the "bump" animation whenever the count changes.
  useEffect(() => {
    const el = badge.current
    if (!el) return
    el.classList.remove('bump')
    void el.offsetWidth
    el.classList.add('bump')
  }, [display])

  // Presenter shortcut: press X to flip X-ray.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'x' || e.metaKey || e.ctrlKey || e.altKey) return
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, [contenteditable]')) return
      toggleXray()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const goToCart = () => {
    go('store')
    requestAnimationFrame(() =>
      document.querySelector('[data-tour="slot-cart"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
    )
  }

  return (
    <header className="hdr" data-tour="header">
      <div className="hdr-inner">
        <a className="brand" href="#/" onClick={() => go('store')} aria-label="Kettlework, home">
          <Kettle />
          <span className="brand-name">Kettlework</span>
        </a>
        <span className="hdr-badge" aria-hidden="true">
          <span className="dot" />
          <b>Shell</b>
          <span>React · layout, routing, this bar</span>
        </span>

        <nav className="nav" aria-label="Pages">
          <a href="#/" aria-current={route === 'store' ? 'page' : undefined} onClick={() => go('store')}>
            Store
          </a>
          <a href="#/learn" aria-current={route === 'learn' ? 'page' : undefined} onClick={() => go('learn')}>
            How it works
          </a>
        </nav>

        <div className="hdr-tools">
          <button
            className="switch"
            role="switch"
            aria-checked={xray}
            onClick={toggleXray}
            title="Show how the page is built (shortcut: X)"
          >
            <span className="switch-track">
              <span className="switch-knob" />
            </span>
            <span>X-ray</span>
          </button>

          <button className="btn btn-ghost" onClick={onTour}>
            <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true">
              <path d="M4 2.5v11l9-5.5z" fill="currentColor" />
            </svg>
            Guided tour
          </button>

          <button className="cart-btn" onClick={goToCart} aria-label={`Cart, ${display} items`}>
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path
                d="M3 5h3l2.2 10.5h9.6L20 8.5H7"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="10" cy="19.5" r="1.4" fill="currentColor" />
              <circle cx="17" cy="19.5" r="1.4" fill="currentColor" />
            </svg>
            <span ref={badge} className="cart-count" data-off={cart.status !== 'loaded'}>
              {display}
            </span>
          </button>
        </div>
      </div>
    </header>
  )
}
