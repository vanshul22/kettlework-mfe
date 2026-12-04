import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { subscribe } from '../events'
import { host } from '../format'
import { registry } from '../registry'
import { useStore } from '../store'

/* Geometry (viewBox 640 x 280). Event pulses travel along these exact paths. */
const PATH = {
  loadProducts: 'M262,92 C262,150 130,138 130,196',
  loadCart: 'M378,92 C378,150 510,138 510,196',
  bus: 'M230,230 C300,156 340,156 410,230', // products -> cart through window
  tap: 'M320,175 L320,92', // shell listens on window too
  cartToShell: 'M510,196 C510,120 470,66 420,56', // cart:updated reaches the shell badge
}

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

interface PulseSpec {
  id: number
  d: string
  color: string
  delay: number
}

function Pulse({ d, color, delay, onDone }: Omit<PulseSpec, 'id'> & { onDone: () => void }) {
  const path = useRef<SVGPathElement>(null)
  const dot = useRef<SVGCircleElement>(null)
  // Keep the latest callback without restarting the animation when the parent re-renders.
  const finish = useRef(onDone)
  finish.current = onDone

  useEffect(() => {
    const p = path.current!
    const len = p.getTotalLength()
    const dur = 850
    let raf = 0
    let t0 = 0
    const tick = (t: number) => {
      if (!t0) t0 = t
      const k = (t - t0 - delay) / dur
      if (k >= 1) return finish.current()
      if (k >= 0 && dot.current) {
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2
        const pt = p.getPointAtLength(e * len)
        dot.current.setAttribute('cx', String(pt.x))
        dot.current.setAttribute('cy', String(pt.y))
        dot.current.setAttribute('opacity', String(Math.min(1, Math.sin(k * Math.PI) * 2)))
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [d, delay])

  return (
    <>
      <path ref={path} d={d} fill="none" stroke="none" />
      <circle ref={dot} r="6" fill={color} opacity="0" className="pulse" />
    </>
  )
}

export function Diagram({ tone }: { tone: 'dark' | 'light' }) {
  const reg = useStore(registry)
  const arrow = useId().replace(/:/g, '') // unique per diagram: two can be on screen at once
  const [pulses, setPulses] = useState<PulseSpec[]>([])
  const seq = useRef(0)

  // A real `mfe:event` on window makes a dot travel the matching route.
  useEffect(() => {
    return subscribe((e) => {
      if (reduceMotion()) return
      const add = (d: string, color: string, delay = 0) =>
        setPulses((p) => [...p.slice(-8), { id: ++seq.current, d, color, delay }])
      if (e.type === 'cart:add') {
        add(PATH.bus, 'var(--products)')
        add(PATH.tap, 'var(--products)', 430)
      } else if (e.type === 'cart:updated' || e.type === 'cart:checkout') {
        add(PATH.cartToShell, 'var(--cart)')
      }
    })
  }, [])

  const done = (id: number) => setPulses((p) => p.filter((x) => x.id !== id))
  const cartDown = reg.cart.status === 'failed'
  const productsDown = reg.products.status === 'failed'

  const node = (
    x: number,
    y: number,
    title: string,
    sub: string,
    url: string,
    color: string,
    down = false,
  ) => (
    <g className={`dg-node ${down ? 'down' : ''}`} style={{ '--c': down ? 'var(--danger)' : color } as CSSProperties}>
      <rect x={x} y={y} width="200" height="70" rx="14" />
      <text x={x + 16} y={y + 28} className="dg-title">
        {title}
      </text>
      <text x={x + 16} y={y + 47} className="dg-sub">
        {down ? 'unreachable' : sub}
      </text>
      <text x={x + 16} y={y + 62} className="dg-url">
        {url}
      </text>
    </g>
  )

  return (
    <svg
      className={`diagram ${tone}`}
      viewBox="0 0 640 290"
      role="img"
      aria-label="Architecture: the shell loads the Products and Cart apps at runtime. Products and Cart talk through events on window."
    >
      <defs>
        <marker id={arrow} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 1l8 4-8 4z" fill="context-stroke" />
        </marker>
      </defs>

      {/* loads at runtime */}
      <path d={PATH.loadProducts} className={`dg-edge ${productsDown ? 'down' : ''}`} markerEnd={`url(#${arrow})`} />
      <path d={PATH.loadCart} className={`dg-edge ${cartDown ? 'down' : ''}`} markerEnd={`url(#${arrow})`} />
      <text x="176" y="148" className="dg-label" textAnchor="end">
        loads at runtime
      </text>
      <text x="464" y="148" className="dg-label" textAnchor="start">
        loads at runtime
      </text>

      {/* events on window */}
      <path d={PATH.bus} className="dg-bus" />
      <path d={PATH.tap} className="dg-tap" />
      <text x="320" y="218" className="dg-label" textAnchor="middle">
        mfe:event on window
      </text>

      {node(220, 22, 'Shell', 'React · layout, routing', host(location.origin), 'var(--shell)')}
      {node(
        30,
        196,
        'Products',
        `${reg.products.meta?.framework ?? 'React'} · ${reg.products.team}`,
        host(reg.products.entry),
        'var(--products)',
        productsDown,
      )}
      {node(
        410,
        196,
        'Cart',
        `${reg.cart.meta?.framework ?? 'Vue'} · ${reg.cart.team}`,
        host(reg.cart.entry),
        'var(--cart)',
        cartDown,
      )}

      {pulses.map((p) => (
        <Pulse key={p.id} d={p.d} color={p.color} delay={p.delay} onDone={() => done(p.id)} />
      ))}
    </svg>
  )
}
