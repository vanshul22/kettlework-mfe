<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive } from 'vue'
import { emit, subscribe } from './events'

interface Line {
  id: string
  name: string
  price: number
  qty: number
}

const STORAGE_KEY = 'kettlework:cart'
const FREE_SHIPPING_AT = 60
const SHIPPING_FEE = 6

function read(): Line[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
  } catch {
    return []
  }
}

// The cart persists itself, so it survives reloads AND a temporary outage of this app.
const lines = reactive<Line[]>(read())

const count = computed(() => lines.reduce((n, l) => n + l.qty, 0))
const subtotal = computed(() => lines.reduce((sum, l) => sum + l.price * l.qty, 0))
const shipping = computed(() => (count.value === 0 || subtotal.value >= FREE_SHIPPING_AT ? 0 : SHIPPING_FEE))
const total = computed(() => subtotal.value + shipping.value)
const toFree = computed(() => Math.max(0, FREE_SHIPPING_AT - subtotal.value))
const progress = computed(() => Math.min(100, (subtotal.value / FREE_SHIPPING_AT) * 100))

/** Save, then tell everyone else (the shell's header badge listens for this). */
function publish() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(lines))
  emit('cart:updated', 'cart', { count: count.value, total: subtotal.value })
}

function add(item: { id: string; name: string; price: number }) {
  const line = lines.find((l) => l.id === item.id)
  if (line) line.qty += 1
  else lines.push({ id: item.id, name: item.name, price: item.price, qty: 1 })
  publish()
}

function change(id: string, delta: number) {
  const i = lines.findIndex((l) => l.id === id)
  if (i < 0) return
  lines[i].qty += delta
  if (lines[i].qty <= 0) lines.splice(i, 1)
  publish()
}

function checkout() {
  emit('cart:checkout', 'cart', { count: count.value, total: total.value })
  lines.splice(0)
  publish()
}

let unsubscribe: (() => void) | undefined
onMounted(() => {
  unsubscribe = subscribe((e) => {
    if (e.type === 'cart:add' && e.payload) add(e.payload as { id: string; name: string; price: number })
  })
  publish() // announce the restored cart so late-loading neighbours can sync
})
onBeforeUnmount(() => unsubscribe?.())

const money = (n: number) => `$${n}`
</script>

<template>
  <section class="cart" aria-labelledby="cart-title">
    <header class="head">
      <h2 id="cart-title" class="title">Your cart</h2>
      <span class="count" aria-live="polite">{{ count }} {{ count === 1 ? 'item' : 'items' }}</span>
    </header>

    <div v-if="count === 0" class="empty">
      <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
        <path
          d="M8 14h6l4 18h18l4-13H16"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <circle cx="21" cy="39" r="2.5" fill="currentColor" />
        <circle cx="34" cy="39" r="2.5" fill="currentColor" />
      </svg>
      <p class="empty-title">Nothing here yet</p>
      <p class="empty-hint">Add something from the catalog and it appears here instantly.</p>
    </div>

    <template v-else>
      <div class="ship" :class="{ unlocked: toFree === 0 }">
        <p class="ship-text">
          <template v-if="toFree === 0">Free shipping unlocked.</template>
          <template v-else>
            Add <b>{{ money(toFree) }}</b> more for free shipping.
          </template>
        </p>
        <div class="bar" role="progressbar" :aria-valuenow="Math.round(progress)" aria-valuemin="0" aria-valuemax="100">
          <div class="fill" :style="{ width: progress + '%' }"></div>
        </div>
      </div>

      <TransitionGroup tag="ul" name="line" class="lines">
        <li v-for="l in lines" :key="l.id" class="line">
          <div class="info">
            <span class="name">{{ l.name }}</span>
            <span class="each">{{ money(l.price) }} each</span>
          </div>
          <div class="stepper">
            <button :aria-label="`Remove one ${l.name}`" @click="change(l.id, -1)">−</button>
            <span class="qty" aria-live="polite">{{ l.qty }}</span>
            <button :aria-label="`Add one ${l.name}`" @click="change(l.id, 1)">+</button>
          </div>
          <span class="sum">{{ money(l.price * l.qty) }}</span>
        </li>
      </TransitionGroup>

      <dl class="totals">
        <div>
          <dt>Subtotal</dt>
          <dd>{{ money(subtotal) }}</dd>
        </div>
        <div>
          <dt>Shipping</dt>
          <dd>{{ shipping === 0 ? 'Free' : money(shipping) }}</dd>
        </div>
        <div class="grand">
          <dt>Total</dt>
          <dd>{{ money(total) }}</dd>
        </div>
      </dl>

      <button class="checkout" @click="checkout">Check out · {{ money(total) }}</button>
    </template>
  </section>
</template>

<style scoped>
/* Vue's scoped styles add a unique data attribute to every selector, so these rules
   can only ever match elements rendered by THIS component. */
.cart {
  --ink: var(--mfe-ink, #15171c);
  --muted: var(--mfe-muted, #5e6472);
  --line-color: var(--mfe-line, #e2e4e9);
  --accent: #0f9d63;
  font-family: inherit;
  color: var(--ink);
  background: var(--mfe-surface, #fff);
  border-radius: 20px;
  padding: 24px;
  box-shadow: 0 1px 0 rgba(21, 23, 28, 0.04), 0 12px 32px -18px rgba(21, 23, 28, 0.25);
}
.head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 18px;
}
.title {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.02em;
  font-variation-settings: 'wdth' 92;
}
.count {
  font-size: 14px;
  color: var(--muted);
}
.empty {
  display: grid;
  justify-items: center;
  text-align: center;
  gap: 4px;
  padding: 28px 8px 20px;
  color: var(--muted);
}
.empty-title {
  margin: 8px 0 0;
  font-weight: 650;
  color: var(--ink);
}
.empty-hint {
  margin: 0;
  font-size: 14px;
  line-height: 1.45;
  max-width: 24ch;
}
.ship {
  margin-bottom: 16px;
}
.ship-text {
  margin: 0 0 8px;
  font-size: 13.5px;
  color: var(--muted);
}
.ship-text b {
  color: var(--ink);
}
.ship.unlocked .ship-text {
  color: var(--accent);
  font-weight: 600;
}
.bar {
  height: 6px;
  border-radius: 99px;
  background: #eceef1;
  overflow: hidden;
}
.fill {
  height: 100%;
  background: var(--accent);
  border-radius: 99px;
  transition: width 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.lines {
  list-style: none;
  margin: 0;
  padding: 0;
}
.line {
  display: grid;
  grid-template-columns: 1fr auto auto;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-top: 1px solid var(--line-color);
}
.info {
  display: grid;
  min-width: 0;
}
.name {
  font-weight: 600;
  font-size: 15px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.each {
  font-size: 13px;
  color: var(--muted);
}
.stepper {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  background: #f2f3f5;
  border-radius: 99px;
  padding: 2px;
}
.stepper button {
  font: inherit;
  width: 26px;
  height: 26px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--ink);
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  transition: background-color 0.15s;
}
.stepper button:hover {
  background: #fff;
}
.stepper button:focus-visible,
.checkout:focus-visible {
  outline: 3px solid var(--accent);
  outline-offset: 2px;
}
.qty {
  min-width: 18px;
  text-align: center;
  font-size: 14px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.sum {
  min-width: 44px;
  text-align: right;
  font-weight: 650;
  font-variant-numeric: tabular-nums;
}
.totals {
  margin: 4px 0 16px;
  padding-top: 12px;
  border-top: 1px solid var(--line-color);
  display: grid;
  gap: 6px;
  font-size: 14px;
  color: var(--muted);
}
.totals div {
  display: flex;
  justify-content: space-between;
}
.totals dt,
.totals dd {
  margin: 0;
}
.totals dd {
  font-variant-numeric: tabular-nums;
}
.grand {
  color: var(--ink);
  font-size: 17px;
  font-weight: 700;
  padding-top: 6px;
}
.checkout {
  width: 100%;
  font: inherit;
  font-weight: 650;
  font-size: 15px;
  color: #fff;
  background: var(--accent);
  border: 0;
  border-radius: 999px;
  padding: 13px 18px;
  cursor: pointer;
  transition: transform 0.15s, filter 0.2s;
}
.checkout:hover {
  filter: brightness(0.94);
}
.checkout:active {
  transform: scale(0.98);
}

.line-enter-active,
.line-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.line-enter-from {
  opacity: 0;
  transform: translateX(14px);
}
.line-leave-to {
  opacity: 0;
  transform: translateX(-14px);
}
@media (prefers-reduced-motion: reduce) {
  .line-enter-active,
  .line-leave-active,
  .fill {
    transition: none;
  }
}
</style>
