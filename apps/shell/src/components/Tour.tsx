import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { bus } from '../bus'
import { TOUR } from '../content'
import { setOffline } from '../loader'
import { registry } from '../registry'
import { useStore } from '../store'
import { go, ui } from '../ui'

export function startTour(step = 0) {
  go('store')
  ui.set({ tour: step })
}

const PAD = 10
const CARD_W = 384
const CARD_H = 250 // estimate, used only to decide above/below placement

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function Tour() {
  const { tour } = useStore(ui)
  const cart = useStore(registry).cart
  const { events } = useStore(bus)
  const [rect, setRect] = useState<DOMRect | null>(null)
  const [view, setView] = useState({ w: innerWidth, h: innerHeight })
  const card = useRef<HTMLDivElement>(null)
  const step = tour === null ? null : TOUR[tour]

  // Each step can change what the page shows (X-ray on, which inspector tab is open).
  useEffect(() => {
    if (!step) return
    ui.set({
      xray: step.xray,
      ...(step.dock ? { dockOpen: step.dock.open, ...(step.dock.tab ? { dockTab: step.dock.tab } : {}) } : {}),
    })
  }, [step])

  // Keep the spotlight glued to its target while layout shifts (dock opens, X-ray reveals, scrolling).
  useEffect(() => {
    if (!step) return
    let el: Element | null = null
    const measure = () => {
      el = document.querySelector(`[data-tour="${step.target}"]`)
      setRect(el ? el.getBoundingClientRect() : null)
      setView({ w: innerWidth, h: innerHeight })
    }
    const settle = window.setTimeout(() => {
      el = document.querySelector(`[data-tour="${step.target}"]`)
      const tall = el ? el.getBoundingClientRect().height > innerHeight * 0.75 : false
      el?.scrollIntoView({
        block: tall ? 'start' : 'center',
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      })
    }, 120)
    measure()
    const tick = window.setInterval(measure, 100)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, true)
    return () => {
      clearTimeout(settle)
      clearInterval(tick)
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure, true)
    }
  }, [step])

  // Keyboard: ← → to move, Esc to leave.
  useEffect(() => {
    if (tour === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') ui.set((s) => ({ ...s, tour: Math.min(TOUR.length - 1, (s.tour ?? 0) + 1) }))
      else if (e.key === 'ArrowLeft') ui.set((s) => ({ ...s, tour: Math.max(0, (s.tour ?? 0) - 1) }))
      else if (e.key === 'Escape') ui.set({ tour: null })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [tour])

  // Move focus to the card when the tour opens so keyboard users land in it.
  useEffect(() => {
    if (tour !== null) card.current?.focus({ preventScroll: true })
  }, [tour === null]) // eslint-disable-line react-hooks/exhaustive-deps

  if (tour === null || !step) return null

  const last = tour === TOUR.length - 1
  const docked = view.w < 760
  const spot = rect && {
    left: Math.max(6, rect.left - PAD),
    top: Math.max(6, rect.top - PAD),
    width: Math.min(view.w - 12, rect.width + PAD * 2),
    height: Math.min(view.h - 12, rect.height + PAD * 2),
  }

  let cardStyle: CSSProperties = {}
  if (!docked) {
    const left = spot ? Math.min(Math.max(16, spot.left), view.w - CARD_W - 16) : (view.w - CARD_W) / 2
    if (spot && spot.top + spot.height + CARD_H + 24 < view.h) {
      cardStyle = { left, top: spot.top + spot.height + 18 }
    } else if (spot && spot.top - CARD_H - 24 > 70) {
      cardStyle = { left, bottom: view.h - spot.top + 18 }
    } else {
      cardStyle = { right: 24, bottom: 'calc(var(--dock-h) + 20px)' }
    }
  }

  const go_ = (n: number) => ui.set({ tour: Math.max(0, Math.min(TOUR.length - 1, n)) })

  return (
    <div className="tour">
      {spot ? <div className="tour-spot" style={spot} aria-hidden="true" /> : <div className="tour-dim" aria-hidden="true" />}

      <div
        ref={card}
        tabIndex={-1}
        className={`tour-card ${docked ? 'docked' : ''}`}
        style={cardStyle}
        role="dialog"
        aria-label={`Guided tour, step ${tour + 1} of ${TOUR.length}: ${step.title}`}
      >
        <div className="tour-top">
          <ol className="tour-dots" aria-label="Tour progress">
            {TOUR.map((s, i) => (
              <li key={s.id}>
                <button
                  className={i === tour ? 'on' : i < tour ? 'seen' : ''}
                  aria-label={`Go to step ${i + 1}: ${s.title}`}
                  aria-current={i === tour ? 'step' : undefined}
                  onClick={() => go_(i)}
                />
              </li>
            ))}
          </ol>
          <button className="tour-x" onClick={() => ui.set({ tour: null })} aria-label="End tour (Esc)">
            ×
          </button>
        </div>

        <h3>{step.title}</h3>
        <p>{step.body}</p>

        {step.id === 'outage' && (
          <button className={`btn tour-action ${cart.offline ? 'is-on' : ''}`} onClick={() => setOffline('cart', !cart.offline)}>
            {cart.offline ? 'Bring the cart back online' : 'Take the cart offline'}
          </button>
        )}
        {step.id === 'events' && (
          <p className="tour-live" aria-live="polite">
            {events.length === 0
              ? 'Waiting for your first click…'
              : `${events.length} ${events.length === 1 ? 'event' : 'events'} so far. Open the Events list below.`}
          </p>
        )}

        <div className="tour-nav">
          <button className="btn btn-quiet" onClick={() => go_(tour - 1)} disabled={tour === 0}>
            Back
          </button>
          {last ? (
            <button className="btn" onClick={() => ui.set({ tour: null })}>
              Finish
            </button>
          ) : (
            <button className="btn" onClick={() => go_(tour + 1)}>
              Next
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
