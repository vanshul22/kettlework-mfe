import { useCallback, useEffect, useRef, useState } from 'react'
import { Art } from './Art'
import { emit } from './events'
import s from './ProductGrid.module.css'

interface Product {
  id: string
  name: string
  note: string
  price: number
  art: string
  tint: string
}

type Load = { state: 'loading' } | { state: 'error'; message: string } | { state: 'ready'; items: Product[] }

export function ProductGrid({ dataUrl }: { dataUrl: string }) {
  const [load, setLoad] = useState<Load>({ state: 'loading' })
  const [added, setAdded] = useState<Record<string, boolean>>({})
  const timers = useRef<Record<string, number>>({})

  const fetchProducts = useCallback(() => {
    setLoad({ state: 'loading' })
    fetch(dataUrl)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json() as Promise<Product[]>
      })
      .then((items) => setLoad({ state: 'ready', items }))
      .catch((e: Error) => setLoad({ state: 'error', message: e.message }))
  }, [dataUrl])

  useEffect(() => {
    fetchProducts()
    const pending = timers.current
    return () => Object.values(pending).forEach(clearTimeout)
  }, [fetchProducts])

  const add = (p: Product) => {
    emit('cart:add', 'products', { id: p.id, name: p.name, price: p.price })
    setAdded((a) => ({ ...a, [p.id]: true }))
    clearTimeout(timers.current[p.id])
    timers.current[p.id] = window.setTimeout(() => setAdded((a) => ({ ...a, [p.id]: false })), 1400)
  }

  return (
    <section className={s.root} aria-labelledby="products-title">
      <header className={s.head}>
        <h2 id="products-title" className={s.title}>
          Brewing gear
        </h2>
        <p className={s.sub}>
          {load.state === 'ready' ? `${load.items.length} items` : 'Loading catalog'} · free shipping over $60
        </p>
      </header>

      {load.state === 'error' ? (
        <div className={s.error} role="alert">
          <strong>The catalog didn’t load.</strong>
          <span>The Products app couldn’t fetch its data ({load.message}).</span>
          <button className={s.retry} onClick={fetchProducts}>
            Try again
          </button>
        </div>
      ) : (
        <ul className={s.grid}>
          {load.state === 'loading'
            ? Array.from({ length: 6 }, (_, i) => (
                <li key={i} className={`${s.card} ${s.skeleton}`} aria-hidden="true">
                  <div className={s.art} />
                  <div className={s.line} style={{ width: '70%' }} />
                  <div className={s.line} style={{ width: '45%' }} />
                </li>
              ))
            : load.items.map((p) => (
                <li key={p.id} className={s.card}>
                  <div className={s.art} style={{ background: p.tint }}>
                    <Art name={p.art} />
                  </div>
                  <div className={s.body}>
                    <h3 className={s.name}>{p.name}</h3>
                    <p className={s.note}>{p.note}</p>
                  </div>
                  <div className={s.foot}>
                    <span className={s.price}>${p.price}</span>
                    <button
                      className={`${s.add} ${added[p.id] ? s.done : ''}`}
                      onClick={() => add(p)}
                      aria-label={`Add ${p.name} to cart`}
                    >
                      {added[p.id] ? 'Added' : 'Add to cart'}
                    </button>
                  </div>
                </li>
              ))}
        </ul>
      )}
    </section>
  )
}
