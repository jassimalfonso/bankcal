// A tiny flight recorder, kept on this phone only. It notes the last few things the app did
// (never what was typed or eaten) and a heartbeat. If the app dies while it's on screen, a freeze
// or a crash, the next launch keeps those notes so the cause can be found: Settings shows them.
const KEY = 'bankcal:diag', LAST = 'bankcal:last-freeze'
let s = null
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* full or private mode: fine */ } }

export function crumb(what) {
  if (!s) return
  s.crumbs.push([Date.now(), String(what).slice(0, 40)])
  if (s.crumbs.length > 12) s.crumbs.shift()
  s.beat = Date.now()
  save()
}

// What the previous run left behind, if it stopped while on screen
export function readStop(prev, now = Date.now()) {
  if (!prev || prev.vis !== 'visible' || !Array.isArray(prev.crumbs) || !prev.crumbs.length) return null
  const lastAct = prev.crumbs.at(-1)[0]
  // only when something was being done shortly before it stopped (an idle app closed by the phone isn't a freeze)
  if (!(prev.beat > 0) || prev.beat - lastAct > 60000 || now - prev.beat < 4000) return null
  return { at: prev.beat, v: prev.v, did: prev.crumbs.slice(-6).map(([t, w]) => [Math.round((t - prev.beat) / 100) / 10, w]) }
}

export function startDiag(version) {
  if (typeof window === 'undefined' || s) return
  try {
    const stop = readStop(JSON.parse(localStorage.getItem(KEY) || 'null'))
    if (stop) localStorage.setItem(LAST, JSON.stringify(stop))
  } catch { /* ignore */ }
  s = { v: version, vis: document.visibilityState, beat: Date.now(), crumbs: [] }
  save()
  const vis = () => { s.vis = document.visibilityState; s.beat = Date.now(); save() }
  document.addEventListener('visibilitychange', vis)
  addEventListener('pagehide', () => { s.vis = 'hidden'; save() })
  addEventListener('pageshow', vis)
  setInterval(() => { if (document.visibilityState === 'visible') { s.beat = Date.now(); save() } }, 2000)
}

export function lastStop() { try { return JSON.parse(localStorage.getItem(LAST) || 'null') } catch { return null } }
export function clearStop() { try { localStorage.removeItem(LAST) } catch { /* ignore */ } }
