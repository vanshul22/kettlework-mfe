/**
 * The event contract between micro frontends (shell's copy).
 *
 * Each app keeps its OWN copy of this file. The contract is a documented API
 * (an event name + a payload shape), not a shared runtime package, so no app
 * can break another by upgrading a library.
 *
 *   cart:add       products -> cart     { id, name, price }
 *   cart:updated   cart -> everyone     { count, total }
 *   cart:checkout  cart -> everyone     { count, total }
 */
export const EVENT_NAME = 'mfe:event'

export interface MfeEvent<T = unknown> {
  type: string
  source: string
  payload?: T
  ts: number
}

export function subscribe(handler: (event: MfeEvent) => void) {
  const listener = (e: Event) => handler((e as CustomEvent<MfeEvent>).detail)
  window.addEventListener(EVENT_NAME, listener)
  return () => window.removeEventListener(EVENT_NAME, listener)
}
