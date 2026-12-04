/**
 * The event contract between micro frontends.
 *
 * Each app keeps its OWN copy of this file. The contract is a documented API
 * (an event name + a payload shape), not a shared runtime package, so no app
 * can break another by upgrading a library.
 */
export const EVENT_NAME = 'mfe:event'

export interface MfeEvent<T = unknown> {
  type: string
  source: string
  payload?: T
  ts: number
}

/** Fire-and-forget: the sender never knows who (if anyone) is listening. */
export function emit<T>(type: string, source: string, payload?: T) {
  const detail: MfeEvent<T> = { type, source, payload, ts: Date.now() }
  window.dispatchEvent(new CustomEvent<MfeEvent<T>>(EVENT_NAME, { detail }))
}

export function subscribe(handler: (event: MfeEvent) => void) {
  const listener = (e: Event) => handler((e as CustomEvent<MfeEvent>).detail)
  window.addEventListener(EVENT_NAME, listener)
  return () => window.removeEventListener(EVENT_NAME, listener)
}
