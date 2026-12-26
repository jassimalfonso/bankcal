import { setMacroLookups } from './ai'
import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { onAuthStateChanged, onIdTokenChanged } from 'firebase/auth'
import { auth } from './firebase'
import { useStore } from './store'
import { useDemoStore, demoPartner } from './demoStore'
import { BUDDIES, Buddy } from './buddies'
import { setBackHandlers } from './motion'
import { useHold } from './Hold'
import { takeEx } from './exLookups'
import { firstTime } from './keyboard'
import ShareSheet from './screens/ShareSheet'
import WorkoutSheet from './screens/WorkoutSheet'
import Swipeable from './Swipeable'
import ErrorBoundary from './ErrorBoundary'
import { applyUpdate, onUpdateReady } from './update'
import { WEEKDAYS, myWorkouts, partnerWorkouts, sameDose, withMoreSets } from './training'
import { afterLog, personalLine } from './motivation'
import { crumb } from './diag'

const DEMO = import.meta.env.MODE === 'demo'
import { weightCheck, fmtSleep, sleepHours, weighInReport, goalProgress, startOf, weekSummary, burnShare, weekBalance, vacationOn, partnerProgress, dailyBudget, dayKey, earned, fmt, isBedtime, isBirthday, isWindDown, logicalDayKey, streak, streakInfo, describeWorkout, DEFAULT_BED, workoutKcal, WORKOUTS } from './calc'
import { useDailyWords } from './quotes'
import { MorningCard, DayResult, WelcomeBack } from './screens/DailyCards'
import { Tour } from './screens/Guide'
import Today from './screens/Today'
import Statement from './screens/Statement'
import Me from './screens/Me'
import Train from './screens/Train'
import { usePartners, usualFoods } from './partner'
import { MILESTONES, reached } from './milestones'
import { oneThing, weekTicks } from './habits'
import { PLANS } from './training'
import Character from './Character'
import AddSheet from './screens/AddSheet'
import { QuickSleep, QuickWeight } from './screens/QuickLog'
import { WeighSheet } from './screens/WeighIn'
import SignIn from './screens/SignIn'
import Onboarding from './screens/Onboarding'
import { play } from './sound'
import { IconMe, IconTrain, IconPlus, IconStatement, IconToday } from './icons'
import { onPC, shortcutFor } from './keyboard'

// Light, dark, or auto (follow the phone). Auto is resolved here to plain 'light' or 'dark' on the
// page, so every dark-mode style applies in auto as well, and it switches live with the phone.
function useMode(mode) {
  const [dark, setDark] = useState(false)
  useEffect(() => {
    if (mode == null) return
    const mq = matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const d = mode === 'dark' || (mode === 'auto' && mq.matches)
      document.documentElement.dataset.mode = d ? 'dark' : 'light'
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', d ? '#101114' : '#F2F3F7')
      setDark(d)
    }
    apply()
    mq.addEventListener?.('change', apply)
    return () => mq.removeEventListener?.('change', apply)
  }, [mode])
  return dark
}

export default function App() {
  const [user, setUser] = useState(undefined) // undefined = still checking
  useEffect(() => onAuthStateChanged(auth, setUser), [])
  const [, bump] = useState(0) // a guest who links Google keeps the same user: redraw so the app sees the change
  useEffect(() => onIdTokenChanged(auth, () => bump((n) => n + 1)), [])
  useMode(user || DEMO ? null : 'light') // signed out: always light. Signed in, the profile decides (below)

  if (DEMO && location.search.includes('buddies')) return <BuddySheet />
  if (DEMO && !location.search.includes('signin')) return <Bank user={{ uid: 'demo', email: 'demo@example.com' }} />
  if (user === undefined) return <div className="loading" />
  if (!user) return <SignIn />
  return <Bank user={user} />
}

function Bank({ user }) {
  const store = DEMO ? useDemoStore() : useStore(user) // eslint-disable-line react-hooks/rules-of-hooks
  const { profile, entries } = store
  const [tab, setTabRaw] = useState('today')
  const [offline, setOffline] = useState(() => typeof navigator !== 'undefined' && navigator.onLine === false)
  useEffect(() => {
    const on = () => setOffline(false), off = () => setOffline(true)
    addEventListener('online', on); addEventListener('offline', off)
    return () => { removeEventListener('online', on); removeEventListener('offline', off) }
  }, [])
  const [dir, setDir] = useState('none') // slide direction for page transitions
  const ORDER = ['today', 'week', 'train', 'me']
  const setTab = (next) => {
    if (next === tab) { window.scrollTo({ top: 0, behavior: 'smooth' }); return }
    setDir(ORDER.indexOf(next) > ORDER.indexOf(tab) ? 'left' : 'right')
    setTabRaw(next)
    window.scrollTo(0, 0) // every page starts at the top
  }
  const [adding, setAdding] = useState(false)
  // a "Back to top" button once you've scrolled down a long page
  const [farDown, setFarDown] = useState(false)
  useEffect(() => {
    let raf = 0
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => setFarDown(window.scrollY > window.innerHeight * 1.2)) }
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  const darkNow = useMode(profile?.mode ?? 'light')
  useEffect(() => {
    const bg = profile?.bg ?? 'glow'
    document.body.dataset.bg = bg
    // match the phone's status bar to the top of the background
    const dark = darkNow
    const top = dark
      ? { sunrise: '#3a2020', ocean: '#10243a', meadow: '#1a2a14', lavender: '#221a3a', sakura: '#3a1a26', beach: '#0f2838', peach: '#3a2612', dusk: '#161a3a', paper: '#1a1a1a' }[bg] ?? '#101114'
      : { sunrise: '#ffe7d6', ocean: '#d8ecff', meadow: '#e6f6d8', lavender: '#ebe3ff', sakura: '#ffe3ee', beach: '#cfefff', peach: '#ffe6c9', dusk: '#d9dcff', paper: '#ffffff' }[bg] ?? '#F2F3F7'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', top)
  }, [profile?.bg, profile?.mode, darkNow])

  // Re-check the clock every minute and when the app returns to the front, so a new day starts on time
  const [, tick] = useState(0)
  useEffect(() => {
    const bump = () => tick((n) => n + 1)
    const id = setInterval(bump, 60000)
    document.addEventListener('visibilitychange', bump)
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', bump) }
  }, [])
  const today = logicalDayKey(profile ?? {})
  const todays = useMemo(() => entries.filter((e) => e.day === today), [entries, today])
  const words0 = useDailyWords(today)
  const seenKey = `bankcal:morning:${user.uid}:${today}`
  const [morning, setMorning] = useState(() => { try { return !localStorage.getItem(seenKey) } catch { return false } })
  useEffect(() => { try { setMorning(!localStorage.getItem(seenKey)) } catch { /* ignore */ } }, [seenKey])
  // Welcome back screen. Settings → Your day decides when: every open, after 2+ hours away, or never.
  //   'always': every fresh open, and again after 30+ minutes away
  //   'away':   only after 2+ hours away (the default)
  const awayFor = () => { try { return Date.now() - (+localStorage.getItem('bankcal:last-active') || 0) } catch { return Infinity } }
  const [hello, setHello] = useState(() => awayFor() > 2 * 3600e3 ? 'away' : 'always')
  useEffect(() => {
    const mark = () => { try { localStorage.setItem('bankcal:last-active', String(Date.now())) } catch { /* ignore */ } }
    mark()
    const id = setInterval(mark, 60000)
    document.addEventListener('visibilitychange', mark)
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', mark) }
  }, [])
  // The morning welcome: first open of the day (unless switched off in Settings), or on request
  const [replay, setReplay] = useState(false)
  // sheets open on top of the page (outside .app), so the colour theme lives on the body too
  useEffect(() => {
    const b = document.body
    for (const c of [...b.classList]) if (c.startsWith('theme-')) b.classList.remove(c)
    if (profile?.theme) b.classList.add(`theme-${profile.theme}`)
  }, [profile?.theme])
  const [plus, setPlus] = useState(false) // the + menu
  const [heldPlus, setHeldPlus] = useState(() => { try { return !!localStorage.getItem('bankcal:hint:held-plus') } catch { return true } })
  // hold the + to skip the menu and go straight to Log food
  const fabHold = useHold(() => { setPlus(false); setAdding(true); firstTime('held-plus'); setHeldPlus(true) })
  const [newVersion, setNewVersion] = useState(false)
  useEffect(() => onUpdateReady(setNewVersion), [])
  const [working, setWorking] = useState(false) // Log a workout, from +
  const [quick, setQuick] = useState(null) // 'weight' or 'sleep', from +; 'weighed' shows the check-in after saving
  const showM = replay || (morning && profile?.morningCard !== false)
  // One time after the share update: show the morning welcome again so the new Share button is seen
  const SHARE_INTRO = `bankcal:intro-share:${user.uid}`
  const [shareNew, setShareNew] = useState(() => { try { return !localStorage.getItem(SHARE_INTRO) } catch { return false } })
  useEffect(() => {
    if (!shareNew || !profile?.onboarded) return
    try { localStorage.setItem(SHARE_INTRO, '1') } catch { /* ignore */ }
    setReplay(true)
  }, [shareNew, profile?.onboarded]) // eslint-disable-line react-hooks/exhaustive-deps
  // Leaving the welcome: the card lifts away while the app rises in underneath
  const [leaving, setLeaving] = useState(false)
  const leave = useCallback((then) => {
    window.scrollTo(0, 0)
    setLeaving(true)
    setTimeout(() => { then(); setLeaving(false) }, 620)
  }, [])
  const helloMode = profile?.helloMode ?? 'away'
  const helloOn = !!hello && helloMode !== 'never' && (helloMode === 'always' || hello === 'away')
  const doneHello = useCallback(() => leave(() => setHello(false)), [leave])
  useEffect(() => {
    let away = 0
    const onVis = () => {
      if (document.hidden) away = Date.now()
      else if (away && Date.now() - away > 2 * 3600e3) setHello('away')
      else if (away && Date.now() - away > 30 * 60 * 1000) setHello((h) => h || 'always')
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])
  const closeMorning = () => { try { localStorage.setItem(seenKey, '1') } catch { /* ignore */ } leave(() => { setHello(false); setMorning(false); setReplay(false); setShareNew(false); setTab('today'); scrollTo(0, 0) }) }
  // Remember each day's base budget, so later weight or plan changes don't rewrite past days
  useEffect(() => {
    if (!profile?.onboarded) return
    // a planned vacation that has ended switches itself off, with a welcome back
    const v = profile.vacation
    if (v?.end && today > v.end) { store.updateProfile({ vacation: null }); notify('Welcome back! 🏖️ Your normal budget is on again.'); return }
    const b = dailyBudget(profile, today)
    const vac = vacationOn(profile, today)
    const dl = profile.days?.[today]
    if (b != null && (dl?.base !== b || !!dl?.vac !== vac)) store.setDay(today, { base: b, vac })
  }, [profile, today]) // eslint-disable-line react-hooks/exhaustive-deps
  const [result, setResult] = useState(false)
  // One toast for the whole app, with optional Undo.
  const [toast, setToast] = useState(null)
  const toastTimer = useRef(null)
  // The buddy pops up to celebrate effort
  const [cheer, setCheer] = useState(null)
  const cheerTimer = useRef()
  const cheerQueue = useRef([])
  const [msShare, setMsShare] = useState(null) // a milestone to share, from the pop-up
  const showNext = useRef(null)
  // sound only for the moments that matter most: all habits done, day closed on budget, a cheer received
  const celebrate = useCallback((text, share = null, sound = false, who = null) => {
    // one at a time: a second celebration waits for the first to finish
    const show = () => {
      const next = cheerQueue.current[0]
      if (!next) { setCheer(null); return }
      try { navigator.vibrate?.([12, 40, 12]) } catch { /* not allowed yet */ }
      if (next.sound) play('win')
      setCheer({ ...next, key: Date.now() })
      cheerTimer.current = setTimeout(() => { cheerQueue.current.shift(); show() }, next.share ? 6000 : 3200)
    }
    showNext.current = show
    cheerQueue.current.push({ text, share, sound, who })
    if (cheerQueue.current.length === 1) show()
  }, [])
  // swipe or tap a pop-up away: the next one (if any) comes straight after
  const dismissCheer = () => { clearTimeout(cheerTimer.current); cheerQueue.current.shift(); showNext.current?.() }
  const dismissToast = () => { clearTimeout(toastTimer.current); setToast(null) }
  // A clear confirmation every time something is logged: a banner from the top with
  // what happened and the new balance; the new line in the list flashes too.
  const [receiptMsg, setReceiptMsg] = useState(null)
  const [fresh, setFresh] = useState(null) // id of the line that was just added or changed
  const receiptTimer = useRef(null)
  const receipt = ({ kind, what, kcal, id, undo }) => {
    clearTimeout(receiptTimer.current)
    const left0 = budgetRef.current
    const left = left0 == null ? null : kind === 'spend' ? left0 - kcal : left0 + kcal
    // the extra line is a nicety: it must never get in the way of the log itself
    let more = ''
    try { more = afterLog({ kind, left, budget: budgetNow.current, kcal, hour: new Date().getHours(), steps: kind === 'steps' ? +(String(what).match(/([\d,]+) (?:steps )?today/)?.[1] ?? '0').replace(/,/g, '') : 0, name: nameRef.current }, Date.now() / 1000) } catch { /* no extra line */ }
    setReceiptMsg({ kind, what, kcal, left, undo, more, key: Date.now() })
    receiptTimer.current = setTimeout(() => setReceiptMsg(null), 4500)
    if (id) { setFresh(id); setTimeout(() => setFresh((f) => (f === id ? null : f)), 2200) }
    try { navigator.vibrate?.(kind === 'spend' ? 12 : [10, 40, 10]) } catch { /* not allowed yet */ }
  }
  const budgetRef = useRef(null)
  const budgetNow = useRef(null), nameRef = useRef('')
  const notify = (text, undo) => {
    clearTimeout(toastTimer.current)
    setToast({ text, undo, key: Date.now() })
    toastTimer.current = setTimeout(() => setToast(null), 4000)
  }
  // Phone Back button: other tabs go back to Today; on Today, a second press closes the app
  setBackHandlers(
    () => { if (plus) { setPlus(false); return true } if (tab !== 'today') { setTab('today'); return true } return false },
    () => notify('Press Back again to close BankCal'),
  )
  // At bedtime, offer to close the day once (if anything was logged and it isn't closed yet).
  const bedKey = `bankcal:bedtime:${user.uid}:${today}`
  useEffect(() => {
    if (!profile?.onboarded || showM) return
    const dl = profile.days?.[today]
    if (isBedtime(profile) && !dl?.closed && entries.some((e) => e.day === today)) {
      try { if (localStorage.getItem(bedKey)) return; localStorage.setItem(bedKey, '1') } catch { /* ignore */ }
      setResult(true)
    }
  }, [profile, today, entries, showM, bedKey])


  // (calculations tolerate a profile that hasn't loaded yet so the hooks below always run in the same order)
  const pf = profile ?? {}
  setMacroLookups(pf.macros) // lookups ask for protein, carbs and fat only when macro tracking is on
  const base = profile ? dailyBudget(profile, today) : null
  const dayLog = pf.days?.[today] ?? {}
  const earn = earned(dayLog, pf.weight)
  const share = burnShare(pf) // how much of what you burn goes into the budget: all, half or none
  const budget = base != null ? base + Math.round(earn.total * share) : null
  // a celebration day has no budget at all: nothing to go over, and the streak simply skips it
  const party = !!dayLog.party
  const budgetFor = (key) => { if (pf.days?.[key]?.party) return null; const b = key === today ? base : (pf.days?.[key]?.base ?? base); return b != null ? b + Math.round(earned(pf.days?.[key], pf.weight).total * share) : null }
  const spent = todays.reduce((a, e) => a + (+e.kcal || 0), 0)
  budgetRef.current = budget != null && !party ? budget - spent : null
  budgetNow.current = budget != null && !party ? budget : null
  nameRef.current = pf.name
  const closed = !!dayLog.closed
  const isBreak = (k) => !!pf.days?.[k]?.vac || !!pf.days?.[k]?.party
  const sInfo = streakInfo(entries, budgetFor, today, closed, isBreak)
  const streakDays = sInfo.days
  const yKey = (() => { const [y, m, d] = today.split('-').map(Number); return dayKey(new Date(y, m - 1, d - 1)) })()
  const yEntries = entries.filter((e) => e.day === yKey)
  const yesterday = yEntries.length && budgetFor(yKey) != null ? { net: budgetFor(yKey) - yEntries.reduce((a, e) => a + e.kcal, 0) } : null
  // keyboard shortcuts on a computer
  useEffect(() => {
    const onKey = (e) => {
      if (!onPC() || !profile) return
      const go = shortcutFor(e, !!document.querySelector('.sheet-wrap, .dawn, [role="dialog"], [aria-modal="true"]'))
      if (!go) return
      e.preventDefault(); setPlus(false)
      if (go === 'food') setAdding(true); else if (go === 'workout') setWorking(true); else setTab(go)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [!profile]) // eslint-disable-line react-hooks/exhaustive-deps

  // One-time re-check. From 11 Dec the weight check could read first-week water loss as "you burn
  // more than we thought" and offer a bigger budget. Anyone who accepted a raise since then gets it
  // worked out again with the corrected sum (which skips that first week), once, and is told.
  const rechecked = useRef(false)
  useEffect(() => {
    if (!profile || rechecked.current || DEMO) return
    if (!(+profile.tdeeAdjust > 0) || !(String(profile.tdeeAdjustAt ?? '') >= '2026-12-11') || profile.tdeeRecheck) return
    rechecked.current = true
    const r = weightCheck({ profile: { ...profile, tdeeAdjust: 0, tdeeAdjustAt: '' }, entries, todayKey: today })
    const next = r.ready ? Math.max(0, Math.min(+profile.tdeeAdjust, r.suggest)) : 0
    const was = dailyBudget(profile, today), now = dailyBudget({ ...profile, tdeeAdjust: next }, today)
    store.updateProfile({ tdeeAdjust: next, tdeeAdjustAt: next ? profile.tdeeAdjustAt : '', tdeeRecheck: 1 })
    if (was != null && now != null && was !== now) setTimeout(() => notify(`We re-checked your budget correction with a better sum: your daily budget is now ${fmt(now)} kcal (it was ${fmt(was)}).`), 1500)
  }, [profile?.tdeeAdjust, profile?.tdeeAdjustAt, profile?.tdeeRecheck, entries.length]) // eslint-disable-line react-hooks/exhaustive-deps

  // the morning words: a line about what you've actually been doing, taking turns with the day's saying
  const words = useMemo(() => {
    const saying = words0.motivation ? { ...words0.motivation, text: words0.motivation.text.replaceAll('{name}', pf.name || 'Your buddy') } : null
    const dayN = (k) => Math.round(new Date(k + 'T12:00').getTime() / 864e5)
    const logged = [...new Set(entries.map((e) => e.day))].sort()
    const before = logged.filter((k) => k < today)
    const wk = weekSummary({ entries, profile: pf, budgetFor, todayKey: today })
    const start = startOf(pf), g = goalProgress(pf, pf.weight)
    const tp = pf.trainPlan
    const facts = logged.length ? {
      name: pf.name, streakDays, weekday: new Date(today + 'T12:00').getDay(),
      daysIn: dayN(today) - dayN(logged[0]) + 1, daysLogged: logged.length,
      away: before.length && !todays.length ? dayN(today) - dayN(before.at(-1)) - 1 : 0,
      yNet: yesterday ? Math.round(yesterday.net) : null, ySteps: +pf.days?.[yKey]?.steps || 0, yWorkouts: pf.days?.[yKey]?.workouts?.length ?? 0,
      weekLogged: wk.logged, weekWithin: wk.within, weekWorkouts: wk.workouts,
      lostKg: start && pf.goal !== 'maintain' ? Math.round((start.w - pf.weight) * 10) / 10 : 0,
      goalPct: g == null ? 0 : Math.round(g * 100), goalLeft: g != null && +pf.targetWeight > 0 ? Math.round((pf.weight - pf.targetWeight) * 10) / 10 : 0,
      trainToday: !!tp?.id && tp.last !== today && (tp.weekdays ?? []).includes(WEEKDAYS[(new Date(today + 'T12:00').getDay() + 6) % 7]),
    } : null
    return { ...words0, motivation: saying, forYou: personalLine(facts, today)?.text ?? null }
  }, [words0.verse?.text, words0.motivation?.text, today, entries.length, streakDays, pf.name, pf.weight, pf.targetWeight, pf.goal, pf.trainPlan?.id, pf.trainPlan?.last, todays.length === 0]) // eslint-disable-line react-hooks/exhaustive-deps
  // Log a food for today; the same food again in the same meal bumps that line's quantity instead
  const logFood = (e) => {
    const base = (nm) => String(nm).replace(/\s×\d+$/, '')
    const q = (nm) => +(String(nm).match(/\s×(\d+)$/)?.[1] ?? 1)
    const same = !e.photo && todays.find((x) => x.meal === e.meal && base(x.name).toLowerCase() === e.name.toLowerCase() && Math.round(x.kcal / q(x.name)) === e.kcal)
    if (same) {
      const n = q(same.name) + 1
      store.updateEntry(same.id, { name: `${base(same.name)} ×${n}`, kcal: same.kcal + e.kcal })
      receipt({ kind: 'spend', what: `${base(same.name)} ×${n}`, kcal: e.kcal, id: same.id, undo: () => store.updateEntry(same.id, { name: same.name, kcal: same.kcal }) })
      return
    }
    const id = store.addEntry({ ...e, day: today })
    crumb('food saved')
    receipt({ kind: 'spend', what: e.name, kcal: e.kcal, id, undo: () => store.removeEntry(id) })
  }
  // Close my day: available any time once something is logged; can be reopened
  const closeDay = () => {
    if (party) { // no result to weigh up on a celebration day
      store.setDay(today, { closed: true })
      play('love')
      notify('Day closed 🌙 Hope it was a good one', () => store.setDay(today, { closed: false }))
      return
    }
    const under = budget != null && spent - budget <= 0
    store.setDay(today, { closed: true })
    play(under ? 'win' : 'love')
    setResult(true)
    notify('Day closed 🌙', () => { store.setDay(today, { closed: false }); setResult(false) })
  }
  const setParty = (on) => {
    store.setDay(today, { party: on })
    if (on) celebrate('Celebration day! 🎉 No budget today, enjoy it.')
    else notify('Back to your usual budget')
  }
  const reopenDay = () => { store.setDay(today, { closed: false }); notify('Day reopened. Log away.') }
  const livePartner = usePartners({
    enabled: !DEMO && !user.isAnonymous, uid: user.uid, profile, updateProfile: store.updateProfile, notify, celebrate, usual: usualFoods(entries),
    summary: { day: today, streak: streakDays, habitsDone: (pf.habits ?? []).filter((id) => dayLog.habits?.[id]).length, habitsTotal: (pf.habits ?? []).length, moved: earn.total > 0, logged: todays.length > 0, weekTicks: weekTicks(pf, today), acc: pf.accessory ?? null,
      // gentle reminders: what the server needs to decide if one is due (times and flags only)
      remind: pf.remindMeal || pf.remindClose ? {
        meal: !!pf.remindMeal, close: !!pf.remindClose, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, bed: pf.bedTime || DEFAULT_BED, name: pf.name,
        left: budget != null && !party ? Math.round(budget - spent) : null, lastFood: todays.length ? Math.max(...todays.map((e) => e.ts || 0)) : null,
        loggedDay: todays.length ? today : null, closed: dayLog.closed ? today : null,
      } : { meal: false, close: false },
      // today's wins for your partner to react to: names only, never food or weight
      // what I trained today, by name, so my partner can see it next to my exercises
      // what I ate today, by name, so my partner can tell today's foods from saved ones
      ate: { d: today, n: [...new Set(todays.map((e) => String(e.name).replace(/\s*[×x]\s*\d+(\.\d+)?$/, '').slice(0, 120)))].slice(0, 40) },
      did: (dayLog.workouts ?? []).map((w) => ({ n: String(w.label || WORKOUTS.find((x) => x.id === w.type)?.label || '').slice(0, 60), d: describeWorkout(w) || '' })).filter((x) => x.n).slice(0, 20),
      wins: [
        // all of today's workouts as one win, so the list stays short
        ...((dayLog.workouts ?? []).length ? [(() => {
          const names = (dayLog.workouts ?? []).map((w) => w.label || WORKOUTS.find((x) => x.id === w.type)?.label).filter(Boolean)
          const n = (dayLog.workouts ?? []).length
          return { id: `w-${n}`, e: '💪', t: n === 1 ? [names[0], describeWorkout(dayLog.workouts[0])].filter(Boolean).join(' · ') : `${n} workouts: ${names.slice(0, 3).join(', ')}${names.length > 3 ? '…' : ''}` }
        })()] : []),
        ...((+dayLog.steps || 0) >= (+pf.stepsGoal || 8000) ? [{ id: 'steps', e: '🚶', t: `Hit ${fmt(+dayLog.steps)} steps` }] : []),
        ...((pf.habits ?? []).length > 0 && (pf.habits ?? []).every((id) => dayLog.habits?.[id]) ? [{ id: 'habits', e: '✅', t: 'All habits done' }] : []),
        ...(dayLog.closed ? [{ id: 'closed', e: '🎯', t: 'Closed the day on budget' }] : []),
        ...(streakDays >= 3 ? [{ id: `streak-${streakDays}`, e: '🔥', t: `${streakDays} days on budget` }] : []),
      ], vacation: vacationOn(pf, today) ? { start: pf.vacation.start, end: pf.vacation.end ?? null, together: !!pf.vacation.together } : null, kgChange: null, goalPct: null, ...partnerProgress({ entries, profile: pf, budgetFor, todayKey: today }) },
  })
  const partner = DEMO && location.search.includes('partner') ? demoPartner(today) : livePartner
  // exercises my partner has looked up online are ready for me too
  useEffect(() => { for (const id of partner?.partners ?? []) takeEx(partner.shares?.[id]?.exLookups) }, [partner?.shares, partner?.partners])

  // Milestones: save newly reached ones and let the buddy announce them
  const reachedIds = profile?.onboarded ? reached({ entries, profile: pf, streakDays }) : []
  const newIds = reachedIds.filter((id) => !pf.badges?.[id])
  // Each milestone is announced once per device, even if the save is slow, the app is open
  // twice, or the cloud copy lags behind: the ids already shown are kept on the phone.
  const msSeen = useRef(null)
  if (!msSeen.current) { try { msSeen.current = new Set(JSON.parse(localStorage.getItem('bankcal:ms-seen') || '[]')) } catch { msSeen.current = new Set() } }
  useEffect(() => {
    if (!newIds.length || showM || helloOn) return // wait until the welcome screen is out of the way
    store.updateProfile({ badges: { ...(pf.badges ?? {}), ...Object.fromEntries(newIds.map((id) => [id, today])) } })
    const fresh = newIds.filter((id) => !msSeen.current.has(id))
    fresh.forEach((id) => msSeen.current.add(id))
    try { localStorage.setItem('bankcal:ms-seen', JSON.stringify([...msSeen.current])) } catch { /* ignore */ }
    if (!fresh.length) return
    const m = MILESTONES.find((x) => x.id === fresh[0])
    celebrate(fresh.length > 1 ? `${fresh.length} milestones reached! ${m.emoji}` : `Milestone: ${m.label} ${m.emoji}`, m)
  }, [newIds.join(','), showM, helloOn]) // eslint-disable-line react-hooks/exhaustive-deps
  // The tour starts by itself once, for accounts made in the last week; anyone can replay it from Settings
  const [tour, setTour] = useState(false)
  useEffect(() => {
    // (on 28 Nov 2026 only, everyone already signed in gets it once too)
    const fresh = profile?.createdAt && Date.now() - profile.createdAt < 7 * 86400000
    if (profile?.onboarded && !profile.tourSeen && (fresh || today === '2026-11-28') && !showM && !helloOn) setTour(true)
  }, [profile?.onboarded, profile?.tourSeen, profile?.createdAt, showM, helloOn, today])
  const endTour = () => { setTour(false); setTab('today'); if (!profile?.tourSeen) { store.updateProfile({ tourSeen: true }); notify('You can replay the tour any time from Settings 🧭') } }
  const focus = profile?.onboarded ? oneThing({ profile: pf, todayKey: today, yesterday, plans: PLANS }) : null

  const guest = !!user.isAnonymous || (DEMO && location.search.includes('guest'))
  // Guest accounts are cleared by Firebase 30 days after they're made
  const guestLeft = guest ? Math.max(0, 30 - Math.floor((Date.now() - (Date.parse(user.metadata?.creationTime) || Date.now() - (DEMO ? 24 * 864e5 : 0))) / 864e5)) : null
  useEffect(() => { if (!guest && user.email && profile && profile.email !== user.email) store.updateProfile({ email: user.email }) }, [guest, user.email, profile?.email]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!profile) return <div className="loading" />
  if (!profile.onboarded) return <Onboarding {...store} />

  const week = weekBalance(entries, budgetFor, today)
  const ctx = { ...store, guest, guestLeft, week, startTour: () => setTour(true), party, setParty, sInfo, logFood, partner, notify, celebrate, receipt, fresh, focus, goTab: setTab, editEntry: (e) => setAdding(e), addFoodOn: (day) => setAdding({ newOn: day }), doWorkout: (m) => setWorking({ start: m }), addEntry: (e) => store.addEntry({ ...e, day: today }), windDown: isWindDown(profile), user, profile, mine: entries, todays, base, budget, earn, dayLog, today, budgetFor, words, streakDays, closeDay, reopenDay, closed, openWords: () => setReplay(true), goSetup: (section) => {
    setTab('me')
    if (section) setTimeout(() => window.dispatchEvent(new CustomEvent('bankcal:open-sec', { detail: section })), 350)
  } }

  return (
    <div className={`app theme-${profile.theme} ${(showM || helloOn) && !leaving ? 'behind' : ''} ${leaving ? 'entering' : ''}`}>
      <main className={`screen slide-${dir} tab-${tab}`} key={tab}>
        {tab === 'today' && <Today {...ctx} />}
        {tab === 'week' && <Statement {...ctx} />}
        {tab === 'train' && <Train {...ctx} />}
        {tab === 'me' && <Me {...ctx} />}
      </main>

      {/* + opens a small menu: spend (food) or deposit (workout) */}
      {plus && <div className="plus-veil" onClick={() => setPlus(false)} />}
      {plus && (
        <div className="plus-menu" role="menu">
          {onPC() ? <p className="plus-tip">Tip: press N to log food, W for a workout</p> : !heldPlus && <p className="plus-tip">Tip: hold + to go straight to Log food</p>}
          <div className="plus-quick">
            <button role="menuitem" onClick={() => { setPlus(false); setAdding({ peek: true }) }} aria-label="Check a food: see its calories, nothing logged"><span>🔍</span><b>Check</b></button>
            <button role="menuitem" onClick={() => { setPlus(false); setQuick('weight') }} aria-label="Log your weight"><span>⚖️</span><b>Weight</b></button>
            <button role="menuitem" onClick={() => { setPlus(false); setQuick('sleep') }} aria-label="Log last night’s sleep"><span>😴</span><b>Sleep</b></button>
          </div>
          <button role="menuitem" onClick={() => { setPlus(false); setWorking(true) }}><span>💪</span><b>Log a workout</b><small>Deposit calories</small></button>
          <button role="menuitem" onClick={() => { setPlus(false); setAdding(true) }}><span>🍽️</span><b>Log food</b><small>Spend calories</small></button>
        </div>
      )}
      <button className={`fab holdable ${plus ? 'open' : ''}`} {...fabHold} onClick={() => setPlus((x) => !x)} aria-label={plus ? 'Close menu' : 'Log food, a workout, weight or sleep'} aria-expanded={plus}>
        <IconPlus size={30} />
      </button>
      {working && (
        <ErrorBoundary onError={() => { setWorking(false); notify('That screen hit a problem and was closed. Please try again.') }}>
        <WorkoutSheet profile={profile} start={working?.start ?? null} logged={dayLog.workouts ?? []} mine={myWorkouts(profile, dayLog.workouts ?? [])} theirs={partnerWorkouts(partner, myWorkouts(profile))} onClose={() => setWorking(false)}
          steps={dayLog.steps} stepsAt={dayLog.stepsAt} onSteps={(v, opt) => {
            const goal = +profile.stepsGoal || 8000
            const before = dayLog.steps ?? null
            store.setDay(today, { steps: v })
            if (v >= goal && !((+dayLog.steps || 0) >= goal)) celebrate(`${fmt(goal)} steps reached! 👟`)
            else receipt({ kind: 'steps', what: opt?.added ? `+${fmt(opt.added)} steps · ${fmt(v)} today` : `${fmt(v)} steps today`, kcal: 0, undo: () => store.setDay(today, { steps: before }) })
            if (!opt?.added) setWorking(false) // a quick add keeps the sheet open for more
          }}
          onKeep={(item) => store.updateProfile({ routine: [...(profile.routine ?? []), item] })}
          onSave={(w) => {
            const id = Date.now().toString(36)
            const before = dayLog.workouts ?? []
            // the same exercise at the same reps and weight, done again today: its sets add up on one line
            const twin = w.item && !w.rid && before.find((x) => x.item && sameDose(x.item, { ...w.item, name: w.item.name ?? w.label }) && (+x.item.sets || 1) + (+w.item.sets || 1) <= 20)
            if (twin) {
              const next = withMoreSets(twin, twin.item, +w.item.sets || 1)
              store.setDay(today, { workouts: before.map((x) => (x.id === twin.id ? next : x)) })
              receipt({ kind: 'deposit', what: `${twin.label}: now ${next.note}`, kcal: Math.max(0, Math.round(workoutKcal(next, profile.weight) - workoutKcal(twin, profile.weight))), id: twin.id, undo: () => store.setDay(today, { workouts: before }) })
              setWorking(false); setTab('today')
              return
            }
            store.setDay(today, { workouts: [...before, { id, ...w }] })
            receipt({ kind: 'deposit', what: w.label || WORKOUTS.find((x) => x.id === w.type)?.label || 'Workout', kcal: Math.round(workoutKcal(w, profile.weight)), id, undo: () => store.setDay(today, { workouts: before }) })
            setWorking(false)
            setTab('today')
          }} />
        </ErrorBoundary>
      )}

      <nav className="tabbar">
        <TabBtn id="today" tab={tab} setTab={setTab} up={farDown} label="Today" Icon={IconToday} />
        <TabBtn id="week" tab={tab} setTab={setTab} up={farDown} label="Progress" Icon={IconStatement} />
        <TabBtn id="train" tab={tab} setTab={setTab} up={farDown} label="Train" Icon={IconTrain} />
        <TabBtn id="me" tab={tab} setTab={setTab} up={farDown} label="Settings" Icon={IconMe} />
      </nav>

      {cheer && (
        <div className="buddy-cheer" role="status" key={cheer.key} style={cheer.share ? { animationDuration: '6s' } : undefined}>
          <Swipeable className="bc-swipe" onGone={dismissCheer} aria-label="Swipe or tap to dismiss">
            <span className="bc-bubble">{cheer.text}
              {cheer.share && <button className="bc-share" onClick={() => setMsShare(cheer.share)}>Share it</button>}
            </span>
            <Character kind={cheer.who?.kind || profile.character} mood="happy" size={84} acc={cheer.who ? cheer.who.acc : profile.accessory} />
          </Swipeable>
        </div>
      )}
      {msShare && <ShareSheet kind="milestone" title="Share this milestone" file="milestone.png" buddies={[profile.character]} notify={notify} data={{ emoji: msShare.emoji, label: msShare.label }} onClose={() => setMsShare(null)} />}
      {offline && <div className="offline-pill" role="status">☁️ Offline · your logs will sync when you’re back</div>}
      {newVersion && !adding && !working && !offline && (
        <button className="update-pill" onClick={applyUpdate}>✨ New version ready <b>Update</b></button>
      )}
      {receiptMsg && (
        <Swipeable className={`receipt ${receiptMsg.kind}`} role="status" key={receiptMsg.key} onGone={() => setReceiptMsg(null)}>
          <span className="rc-icon" aria-hidden="true">{{ spend: '🍽️', deposit: '💪', steps: '👣', edit: '✏️', add: '🗓️' }[receiptMsg.kind]}</span>
          <span className="rc-text">
            <b>{receiptMsg.kind === 'spend' ? `Spent ${fmt(receiptMsg.kcal)} kcal` : receiptMsg.kind === 'deposit' ? (share === 1 ? `Deposited +${fmt(receiptMsg.kcal)} kcal` : share === 0 ? `Burned ${fmt(receiptMsg.kcal)} kcal 💪` : `Burned ${fmt(receiptMsg.kcal)} · +${fmt(Math.round(receiptMsg.kcal * share))} kcal added`) : receiptMsg.kind === 'steps' ? 'Steps saved' : receiptMsg.kind === 'add' ? 'Added' : 'Changes saved'}</b>
            <small>{receiptMsg.what}{receiptMsg.left != null && receiptMsg.kind !== 'edit' && receiptMsg.kind !== 'steps' && receiptMsg.kind !== 'add' ? ` · ${fmt(receiptMsg.left)} kcal left` : ''}</small>
            {receiptMsg.more && <em>{receiptMsg.more}</em>}
          </span>
          {receiptMsg.undo && <button onClick={() => { receiptMsg.undo(); setReceiptMsg(null) }}>Undo</button>}
        </Swipeable>
      )}
      {toast && !cheer && (
        <Swipeable className="toast" role="status" key={toast.key} onGone={dismissToast}>
          <span>{toast.text}</span>
          {toast.undo && <button onClick={() => { toast.undo(); setToast(null) }}>Undo</button>}
        </Swipeable>
      )}
      {!showM && helloOn && profile.onboarded && <WelcomeBack leaving={leaving} profile={profile} left={budget != null ? budget - spent : null} onDone={doneHello}
        onSkipNext={() => { store.updateProfile({ helloMode: 'never' }); notify('Got it, you’ll go straight in next time. Change it in Settings → Your day.') ; doneHello() }} />}
      {quick === 'weight' && <QuickWeight profile={profile} dayLog={dayLog} onClose={() => setQuick(null)} onSave={(w) => { store.setDay(today, { weight: w }); store.updateProfile({ weight: w }); setQuick('weighed') }} />}
      {quick === 'weighed' && (() => { const r = +dayLog.weight > 0 ? weighInReport(profile, today) : null; return r ? <WeighSheet r={r} profile={profile} today={today} onClose={() => setQuick(null)} /> : null })()}
      {quick === 'sleep' && <QuickSleep profile={profile} dayLog={dayLog} onClose={() => setQuick(null)} onSave={(sl) => { store.setDay(today, { sleep: sl }); setQuick(null); const h = sleepHours(sl); notify(`😴 ${fmtSleep(h)} of sleep saved`) }} />}
      {showM && <MorningCard notify={notify} isNew={shareNew} focus={focus} leaving={leaving} profile={profile} budget={budget} sleep={dayLog.sleep} onSleep={(sl) => store.setDay(today, { sleep: sl })} words={words} yesterday={yesterday} streakDays={streakDays} birthday={isBirthday(profile, today)} onClose={closeMorning} />}
      {tour && !showM && !helloOn && <Tour setTab={setTab} onDone={endTour} profile={profile} />}
      {result && <DayResult guest={guest} guestLeft={guestLeft} notify={notify} profile={profile} budget={budget} spent={spent} earn={earn} week={weekBalance(entries, budgetFor, today)} logged={todays.length} streakDays={streak(entries, budgetFor, today, true, isBreak)} today={today} onClose={() => setResult(false)} />}

      {adding && (
        <ErrorBoundary onError={() => { setAdding(false); notify('That screen hit a problem and was closed. Please try again.') }}>
        <AddSheet
          {...ctx}
          editing={adding === true || adding?.newOn || adding?.peek ? null : adding}
          peek={!!adding?.peek}
          forDay={adding?.newOn ?? null}
          onClose={() => setAdding(false)}
          onRemove={(old) => {
            store.removeEntry(old.id)
            notify(`Removed ${old.name}`, () => store.addEntry({ name: old.name, kcal: old.kcal, meal: old.meal, photo: old.photo, day: old.day, cat: old.cat, serving: old.serving, full: old.full, p: old.p, c: old.c, f: old.f }))
            setAdding(false)
          }}
          onSave={(e) => {
            if (adding?.newOn) {
              // food added to a past day: stays on that day, and you stay on Progress
              const day = adding.newOn
              const id = store.addEntry({ ...e, day })
              receipt({ kind: 'add', what: `${e.name} added to ${new Date(day + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })} · ${fmt(e.kcal)} kcal`, kcal: 0, undo: () => store.removeEntry(id) })
              setAdding(false)
              return
            }
            if (adding !== true && !adding?.peek) {
              const old = adding
              store.updateEntry(old.id, e)
              receipt({ kind: 'edit', what: e.name, kcal: 0, id: old.id, undo: () => store.updateEntry(old.id, { name: old.name, kcal: old.kcal, meal: old.meal, photo: old.photo ?? null, serving: old.serving ?? '' }) })
              setAdding(false)
              return
            }
            // the sheet always closes, even if something goes wrong while saving
            try { logFood(e) } finally { setAdding(false); setTab('today') }
          }}
        />
        </ErrorBoundary>
      )}
    </div>
  )
}

// Scrolled far down: the tab you're on turns into "↑ Top", one tap takes you back up
function TabBtn({ id, tab, setTab, label, Icon, up }) {
  const top = up && tab === id
  return (
    <button data-tour={id} className={`tab ${tab === id ? 'on' : ''} ${top ? 'to-top' : ''}`} onClick={() => setTab(id)} aria-current={tab === id ? 'page' : undefined} aria-label={top ? 'Back to top' : undefined}>
      {top ? <svg className="tab-up" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg> : <Icon />}
      <span>{top ? 'Top' : label}</span>
    </button>
  )
}

function BuddySheet() {
  return (
    <div style={{ padding: 14, display: 'grid', gridTemplateColumns: '120px repeat(4, 1fr)', gap: 6, alignItems: 'center', fontFamily: 'Nunito Variable, sans-serif' }}>
      <div />{['On track', 'Nearly out', 'Over', 'Asleep'].map((t) => <b key={t} style={{ fontSize: 13, color: '#8a8a90', textAlign: 'center' }}>{t}</b>)}
      {Object.entries(BUDDIES).map(([id, b], i) => [
        <b key={id} style={{ fontSize: 16 }}>{i + 1}. {b.label}</b>,
        ...['happy', 'calm', 'ok', 'full', 'coma', 'sleepy'].map((m) => <div key={id + m} style={{ display: 'grid', placeItems: 'center' }}><Buddy id={id} mood={m} size={84} /></div>),
      ])}
    </div>
  )
}
