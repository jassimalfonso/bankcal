// Small motion helpers. All respect "reduce motion" in the phone's settings.
import { useEffect, useRef, useState } from 'react'

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

// Smoothly counts a number to its new value.
export function useCountUp(value, ms = 650) {
  const [shown, setShown] = useState(value)
  const from = useRef(value)
  useEffect(() => {
    if (value == null || reduced()) { setShown(value); from.current = value; return }
    const start = performance.now(), a = from.current ?? value, b = value
    if (a === b) return
    let raf
    const tick = (t) => {
      const k = Math.min(1, (t - start) / ms)
      const e = 1 - Math.pow(1 - k, 3)
      setShown(Math.round(a + (b - a) * e))
      if (k < 1) raf = requestAnimationFrame(tick)
      else from.current = b
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); from.current = b }
  }, [value, ms])
  return shown
}

// Swipe a row left to reveal / trigger delete. With onRight, a swipe right runs it (log again).
export function useSwipe(onDelete, onRight) {
  const [dx, setDx] = useState(0)
  const st = useRef(null)
  const handlers = {
    onTouchStart: (e) => { st.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, lock: null } },
    onTouchMove: (e) => {
      const s = st.current
      if (!s) return
      const mx = e.touches[0].clientX - s.x, my = e.touches[0].clientY - s.y
      if (s.lock == null && (Math.abs(mx) > 8 || Math.abs(my) > 8)) s.lock = Math.abs(mx) > Math.abs(my) ? 'x' : 'y'
      if (s.lock === 'x') setDx(Math.min(onRight ? 120 : 0, Math.max(-140, mx)))
    },
    onTouchEnd: () => {
      if (dx > 84 && onRight) { navigator.vibrate?.(12); setDx(0); onRight() }
      else if (dx < -100) { navigator.vibrate?.(15); onDelete() } else setDx(dx < -40 ? -84 : 0)
      st.current = null
    },
  }
  return { dx, setDx, handlers }
}

// Drag a bottom sheet down to close it.
export function useSheetDrag(onClose) {
  const [dy, setDy] = useState(0)
  const st = useRef(null)
  return {
    style: dy ? { transform: `translateY(${dy}px)`, transition: 'none' } : undefined,
    handle: {
      onTouchStart: (e) => { st.current = e.touches[0].clientY },
      onTouchMove: (e) => { if (st.current != null) setDy(Math.max(0, e.touches[0].clientY - st.current)) },
      onTouchEnd: () => { if (dy > 110) onClose(); setDy(0); st.current = null },
    },
  }
}

// Close an overlay with the Escape key (keyboard and hardware keyboards on tablets)
// Escape key and the phone's Back button both close the top-most sheet.
// How Back works: while the app is open we keep one spare history entry. Pressing Back
// uses it up; we close the top sheet (or go back to Today) and put a fresh one back.
// Only on Today with nothing open does Back leave, and only when pressed twice.
const backStack = [] // refs to close functions, newest last
let backRoot = null // () => true if it handled Back (e.g. switched to Today)
let backExit = null // () => shows "press Back again to close"
let armed = false
let exitAt = 0
function arm() {
  if (armed) return
  try { history.pushState({ bankcal: true }, ''); armed = true } catch { /* ignore */ }
}
if (typeof window !== 'undefined') {
  // browsers only honour history entries added after the person has touched the page
  addEventListener('pointerdown', arm, { capture: true, passive: true })
  addEventListener('popstate', () => {
    armed = false
    // (on Android with CloseWatcher, Back closes sheets before this runs; this covers
    // a computer's Back button and older phones)
    const top = backStack[backStack.length - 1]
    if (top) { top.current?.(); arm(); return }
    if (backRoot?.()) { arm(); return }
    if (Date.now() - exitAt < 2500) { history.back(); return } // second press: leave
    exitAt = Date.now()
    backExit?.()
    arm()
  })
}
export function setBackHandlers(root, exit) { backRoot = root; backExit = exit }

export function useEscape(onClose) {
  const ref = useRef(onClose)
  ref.current = onClose
  useEffect(() => {
    backStack.push(ref)
    // Newer Chrome (Android) can close a sheet with Back without a history step, so there's
    // no page-turn animation (that was the jitter). Older browsers use the history guard above.
    let watcher = null
    let alive = true
    const watch = () => {
      if (typeof window === 'undefined' || !('CloseWatcher' in window)) return false
      try {
        watcher = new window.CloseWatcher()
        watcher.onclose = () => {
          watcher = null
          ref.current?.()
          // still open (e.g. a sheet that went back one step): keep listening
          setTimeout(() => { if (alive && !watcher) watch() }, 0)
        }
        return true
      } catch { return false }
    }
    const usingWatcher = watch()
    const h = (e) => { if (!usingWatcher && e.key === 'Escape' && backStack[backStack.length - 1] === ref) ref.current?.() }
    addEventListener('keydown', h)
    return () => {
      alive = false
      watcher?.destroy()
      removeEventListener('keydown', h)
      const i = backStack.indexOf(ref)
      if (i >= 0) backStack.splice(i, 1)
    }
  }, [])
}

// Side column on a wide screen (Fold unfolded): keeps the panel in view while the other
// column scrolls. If the panel is taller than the screen, it scrolls up just far enough
// to show its bottom above the tab bar, then holds there.
export function useStickyFit(ref, key) {
  useEffect(() => {
    const el = ref.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const fit = () => {
      const room = (window.visualViewport?.height ?? window.innerHeight) - 104 // tab bar + breathing room
      el.style.setProperty('--stick-top', `${Math.min(16, Math.round(room - el.offsetHeight))}px`)
    }
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    window.addEventListener('resize', fit)
    fit()
    return () => { ro.disconnect(); window.removeEventListener('resize', fit) }
  }, [ref, key])
}

// Wide screens (Fold unfolded): each tab has a left column (its title and main panel) that never
// moves while the right column scrolls. If the column is taller than the screen, its panel is
// scaled down just enough to fit above the tab bar. If even that isn't enough (a long routine),
// the column simply scrolls with the page instead of being pinned and cut off.
export function useSideFit(sideRef, panelRef, key) {
  useEffect(() => {
    const side = sideRef.current, panel = panelRef?.current ?? null
    if (!side || typeof ResizeObserver === 'undefined') return
    const set = (v) => { if (panel) panel.style.zoom = v === 1 ? '' : String(v) }
    // Always measured at full size first, in the same frame (nothing is drawn in between), so the
    // answer never depends on the zoom it had. Zoom changes how text wraps, so measuring a shrunk
    // panel and scaling up guessed wrong, and the panel flipped between two sizes every second.
    const fit = () => {
      const cs = getComputedStyle(side)
      if (cs.display === 'contents') { set(1); delete side.dataset.loose; return } // phones: no side column
      const room = (window.visualViewport?.height ?? window.innerHeight) - (parseFloat(cs.top) || 14) - (window.innerWidth >= 1024 ? 28 : 134) // on a computer the tabs sit at the side; otherwise the tab bar and the space kept clear under the page
      set(1)
      const total = side.getBoundingClientRect().height
      const natural = panel ? panel.getBoundingClientRect().height : 0
      let next = 1, loose = false
      if (total > room + 1) {
        next = panel && natural > 0 ? (room - (total - natural)) / natural : 0
        if (next < 0.72) { next = 1; loose = true }
        else next = Math.floor(next * 50) / 50 // 2% steps, rounded down so it always fits
      }
      if (loose) side.dataset.loose = '1'; else delete side.dataset.loose
      set(next)
    }
    const ro = new ResizeObserver(fit)
    ro.observe(side); if (panel) ro.observe(panel)
    window.addEventListener('resize', fit)
    fit()
    return () => { ro.disconnect(); window.removeEventListener('resize', fit); set(1); delete side.dataset.loose }
  }, [sideRef, panelRef, key])
}
