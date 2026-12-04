import { getInstance, loadRemote, registerRemotes } from '@module-federation/runtime'
import { patchRemote, registry, type RemoteMeta, type RemoteName } from './registry'

/** The contract every remote fulfils. The shell depends on this and nothing else. */
export interface RemoteModule {
  mount(el: HTMLElement): () => void
  meta: RemoteMeta
}

/**
 * Loading policy: how long to wait, how often to retry, how long to back off.
 * A slow remote shouldn't hang the page; a flaky one deserves one more chance.
 */
export const LOAD_POLICY = {
  retries: 1,
  timeoutMs: 6000,
  backoffMs: 400,
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

function withTimeout<T>(p: Promise<T>, ms: number, what: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${what} timed out after ${ms / 1000}s`)), ms)
    p.then(
      (v) => (clearTimeout(timer), resolve(v)),
      (e) => (clearTimeout(timer), reject(e)),
    )
  })
}

export async function loadWithRetry(name: RemoteName): Promise<RemoteModule> {
  const { retries, timeoutMs, backoffMs } = LOAD_POLICY
  let lastError: unknown
  for (let attempt = 0; attempt <= retries; attempt++) {
    patchRemote(name, { attempts: attempt + 1 })
    try {
      const mod = await withTimeout(loadRemote<RemoteModule>(`${name}/mount`), timeoutMs, `Loading ${name}`)
      if (!mod) throw new Error(`${name} returned no module`)
      return mod
    } catch (err) {
      lastError = err
      if (attempt < retries) await sleep(backoffMs * 2 ** attempt)
    }
  }
  throw lastError
}

type RegisteredRemote = Parameters<typeof registerRemotes>[0][number]

/**
 * The Vite federation plugin registers remotes under an internal, namespaced name
 * (e.g. "__mfe_internal__shell__...__cart"), so look up the real registration
 * instead of assuming the name we use in loadRemote().
 */
function findRegistered(name: RemoteName) {
  const host = getInstance((i) => i.name === 'shell') ?? getInstance()
  return host?.options.remotes.find((r) => r.name === name || r.alias === name || r.name.endsWith(`__${name}`))
}

/**
 * Chaos switch. Re-points a remote at a host that doesn't exist (the .invalid TLD
 * never resolves), then reloads its slot. The failure the shell sees is a real
 * failed network load, exactly like a crashed or undeployed remote.
 */
export function setOffline(name: RemoteName, offline: boolean) {
  const remote = registry.get()[name]
  const entry = offline ? `https://offline.invalid/${name}/remoteEntry.js` : `${remote.origin}/remoteEntry.js`
  const existing = findRegistered(name)
  // force: true drops the cached module so the next load really hits the new address.
  registerRemotes([{ ...(existing ?? { name, type: 'module' }), entry } as RegisteredRemote], { force: true })
  patchRemote(name, {
    offline,
    entry,
    status: 'loading',
    error: undefined,
    generation: remote.generation + 1,
  })
}

export function reload(name: RemoteName) {
  patchRemote(name, { status: 'loading', error: undefined, generation: registry.get()[name].generation + 1 })
}
