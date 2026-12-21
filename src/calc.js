// Budget maths — Mifflin-St Jeor BMR × activity factor − goal deficit.

export const ACTIVITY = [
  { id: 'sedentary', label: 'Desk job', hint: 'Little to no exercise', f: 1.2 },
  { id: 'light', label: 'Light', hint: '1–3 workouts a week', f: 1.375 },
  { id: 'moderate', label: 'Moderate', hint: '3–5 workouts a week', f: 1.55 },
  { id: 'active', label: 'Active', hint: '6–7 workouts a week', f: 1.725 },
]

export const GOALS = [
  { id: 'maintain', label: 'Maintain', hint: 'Stay where I am', perDay: 0 },
  { id: 'lose025', label: 'Lose 0.25 kg/wk', hint: 'Gentle, easy to keep', perDay: 275 },
  { id: 'lose05', label: 'Lose 0.5 kg/wk', hint: 'Steady, needs discipline', perDay: 550 },
]

export const KCAL_PER_KG = 7700
const FLOOR = { m: 1500, f: 1200 } // never budget below a safe minimum

// Age from birthday (YYYY-MM-DD); falls back to a typed age from older versions.
export function ageOf(p, now = new Date()) {
  if (p?.birthDate) {
    const [y, m, d] = p.birthDate.split('-').map(Number)
    let a = now.getFullYear() - y
    if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) a--
    return a > 0 && a < 120 ? a : null
  }
  return +p?.age > 0 ? +p.age : null
}

export function isBirthday(p, key) {
  if (!p?.birthDate) return false
  return p.birthDate.slice(5) === key.slice(5)
}

// What's still needed before a budget can be worked out
export function missingFor(p) {
  const m = []
  if (!(ageOf(p) > 0)) m.push('your birthday')
  if (!(+p?.height > 0)) m.push('your height')
  if (!(+p?.weight > 0)) m.push('your weight')
  return m
}

export function bmr({ sex, weight, height, ...p }) {
  const base = 10 * +weight + 6.25 * +height - 5 * (ageOf(p) ?? 0)
  return sex === 'm' ? base + 5 : base - 161
}

// p.weight is the latest weight; a target-weight plan (if set) replaces the simple goal.
export function breakdown(p) {
  if (!(p.weight > 0 && p.height > 0 && ageOf(p) > 0)) return null
  const b = bmr(p)
  // One base for everyone: daily life without exercise (×1.2). Exercise is added only when it's logged,
  // so it's never counted twice and rest days and active days get different budgets.
  const act = ACTIVITY[0]
  const goal = GOALS.find((g) => g.id === p.goal) ?? GOALS[0]
  const pl = plan(p, p.weight)
  // an active plan sets the deficit; reached = maintain; not started or past its date = simple goal
  const deficit = pl?.active ? pl.deficit : pl?.reached ? 0 : goal.perDay
  // tdeeAdjust: a personal correction learned from real weigh-ins (see weightCheck), ±500 at most
  const tdee = b * act.f + Math.max(-500, Math.min(500, +p.tdeeAdjust || 0))
  const floor = FLOOR[p.sex] ?? 1200
  const auto = Math.max(floor, Math.round((tdee - deficit) / 10) * 10)
  return { bmr: Math.round(b), tdee: Math.round(tdee), deficit, floor, auto, plan: pl }
}

// Base budget for the day (before activity deposits). With a day `key`, breaks apply:
//  • vacation mode: eat at maintenance (no fat loss, no gain)
//  • weekend mode: a little less on weekdays, more on the weekend; the week's total stays the same
export function dailyBudget(p, key) {
  const bd = breakdown(p)
  const b = p.customBudget > 0 ? +p.customBudget : bd?.auto ?? null
  if (b == null || !key) return b
  if (vacationOn(p, key) && bd) return Math.max(b, Math.round(bd.tdee / 10) * 10)
  const wp = weekendPlan(p, b, bd)
  if (wp) return wp.days.includes(parseDay(key).getDay()) ? b + wp.plus : b - wp.minus
  return b
}

// Weekend mode: weekdays give up a little so the weekend gets more. If weekdays are already at
// the safe minimum, the weekend still gets its extra, but the week's deficit shrinks by `cost`.
export function weekendPlan(p, b = null, bd = breakdown(p)) {
  const w = p?.weekend
  b ??= p?.customBudget > 0 ? +p.customBudget : bd?.auto ?? null
  if (!w?.on || !(+w.size > 0) || b == null) return null
  const days = w.days?.length ? w.days : [6, 0]
  if (days.length >= 7) return null
  const n = days.length
  const want = Math.round((+w.size * n) / (7 - n) / 10) * 10
  const minus = Math.min(want, Math.max(0, b - (bd?.floor ?? 1200)))
  const plus = +w.size
  const cost = Math.max(0, plus * n - minus * (7 - n)) // kcal a week less deficit
  return { days, minus, plus, cost }
}

// Vacation mode: on from `start`, until `end` if one was set, unless paused
export function vacationOn(p, key) {
  const v = p?.vacation
  return !!(v && v.start && !v.paused && key >= v.start && (!v.end || key <= v.end))
}
// Which day of the vacation `key` is (1 = first day)
export const vacationDay = (p, key) => (p?.vacation?.start ? Math.round((parseDay(key) - parseDay(p.vacation.start)) / 864e5) + 1 : 0)
export const vacationLength = (p) => (p?.vacation?.start && p.vacation.end ? Math.round((parseDay(p.vacation.end) - parseDay(p.vacation.start)) / 864e5) + 1 : null)

export const fmt = (n) => Math.round(n).toLocaleString('en-US')

export function dayKey(d = new Date()) {
  const z = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`
}

export function mealFor(date = new Date()) {
  const h = date.getHours()
  if (h < 11) return 'Breakfast'
  if (h < 15) return 'Lunch'
  if (h < 18) return 'Snack'
  return 'Dinner'
}

// ───────── Activity "deposits" ─────────
// Walking/running MET by speed (km/h), from the Compendium of Physical Activities.
const MET = [[3.2, 2.8], [4.0, 3.0], [4.8, 3.5], [5.6, 4.3], [6.4, 5.0], [7.2, 7.0], [8.0, 8.3], [9.7, 9.8], [11.3, 11.0], [12.9, 11.8]]
export function metFor(kmh) {
  if (!(kmh > 0)) return 0
  if (kmh <= MET[0][0]) return MET[0][1]
  for (let i = 1; i < MET.length; i++) {
    const [s1, m1] = MET[i - 1], [s2, m2] = MET[i]
    if (kmh <= s2) return m1 + ((kmh - s1) / (s2 - s1)) * (m2 - m1)
  }
  return MET[MET.length - 1][1]
}
export const BASE_STEPS = 3000 // everyday steps already counted in a desk-job budget

// Calories earned today from steps (above the everyday baseline) and treadmill time.
export function earned(day, weightKg) {
  const w = +weightKg || 70
  const steps = Math.max(0, (+day?.steps || 0) - BASE_STEPS)
  // net walking cost ≈ 2.5 MET × 3.5 ml/kg/min ÷ 200 ≈ 0.044 kcal/kg per minute, ~100 steps a minute
  const stepKcal = steps * 0.00044 * w
  const tm = +day?.treadMin || 0
  const treadKcal = tm > 0 ? Math.max(0, metFor(+day?.treadSpeed || 5) - 1) * w * (tm / 60) : 0
  const workKcal = (day?.workouts ?? []).reduce((a, x) => a + workoutKcal(x, w), 0)
  return { steps: Math.round(stepKcal), tread: Math.round(treadKcal), work: Math.round(workKcal), total: Math.round(stepKcal + treadKcal + workKcal) }
}

// ───────── Weight plan (target weight between two dates) ─────────
const DAY = 86400000
const SAFE_MAX_DEFICIT = 1000 // kcal/day — about 1 kg a week
const parseDay = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d) }

export function plan(p, currentWeight, todayKey = dayKey()) {
  if (!(+p.targetWeight > 0)) return null
  const w = +currentWeight || +p.weight
  if (!(w > 0)) return null
  // at or below target counts as reached, with or without a date
  if (w <= +p.targetWeight) return { daysLeft: 0, toLose: 0, needed: 0, deficit: 0, tooFast: false, realisticEnd: todayKey, reached: true, notStarted: false, expired: false, active: false }
  if (!p.endDate) return null
  const today = parseDay(todayKey)
  const end = parseDay(p.endDate)
  // plan only runs between its start date and its end date
  const notStarted = !!p.startDate && parseDay(p.startDate) > today
  const expired = end < today
  const daysLeft = Math.max(1, Math.round((end - today) / DAY))
  const toLose = Math.max(0, w - +p.targetWeight)
  const needed = (toLose * KCAL_PER_KG) / daysLeft
  const tooFast = needed > SAFE_MAX_DEFICIT
  const realisticDays = Math.ceil((toLose * KCAL_PER_KG) / 750)
  const realisticEnd = dayKey(new Date(today.getTime() + realisticDays * DAY))
  const active = !notStarted && !expired && toLose > 0
  const deficitUsed = active ? Math.min(needed, SAFE_MAX_DEFICIT) : 0
  // expected loss per week, mostly fat: 7 days × daily deficit ÷ 7,700 kcal per kg
  const rateNeeded = (needed * 7) / KCAL_PER_KG
  const rate = (deficitUsed * 7) / KCAL_PER_KG
  return { rateNeeded: Math.round(rateNeeded * 100) / 100, rate: Math.round(rate * 100) / 100, pctPerWeek: Math.round((rateNeeded / w) * 1000) / 10, pace: paceFor(rateNeeded, w), daysLeft, toLose, needed: Math.round(needed), deficit: active ? Math.round(Math.min(needed, SAFE_MAX_DEFICIT)) : 0, tooFast: active && tooFast, realisticEnd, reached: toLose === 0, notStarted, expired: expired && toLose > 0, active }
}

// How long the goal really takes with the budget this person actually gets. The plan says what the
// date needs, but the budget can't always give it: it never drops under the safe minimum, weekend
// mode hands some of the week's deficit back, and a lighter body burns less as the weeks go by.
// So this walks forward a week at a time with the real budget and says when the target is reached.
//   wanted   the daily deficit the plan (or simple goal) asks for
//   gives    what the budget gives today · rate: that in kg a week
//   limited  the budget can't give what the date needs (by more than a rounding step)
export function goalForecast(p, todayKey = dayKey()) {
  const target = p?.goal !== 'maintain' ? +p?.targetWeight : 0
  const bd = p ? breakdown(p) : null
  if (!bd || !(target > 0) || !(+p.weight > target)) return null
  const wanted = bd.deficit, adj = Math.max(-500, Math.min(500, +p.tdeeAdjust || 0))
  const dayDeficit = (w) => {
    const tdee = bmr({ ...p, weight: w }) * ACTIVITY[0].f + adj
    const budget = p.customBudget > 0 ? +p.customBudget : Math.max(bd.floor, Math.round((tdee - wanted) / 10) * 10)
    const wp = weekendPlan(p, budget, { floor: bd.floor })
    return tdee - budget - (wp ? wp.cost / 7 : 0)
  }
  const gives = dayDeficit(+p.weight)
  const base = { wanted: Math.round(wanted), gives: Math.round(gives), rate: Math.round(((gives * 7) / KCAL_PER_KG) * 100) / 100, floor: bd.floor, atFloor: !(p.customBudget > 0) && bd.auto <= bd.floor, limited: gives < wanted - 25 }
  if (!(gives > 20)) return { ...base, never: true, days: null, date: null }
  let w = +p.weight, days = 0
  while (w > target && days < 3650) {
    const d = dayDeficit(w)
    if (!(d > 20)) return { ...base, never: true, days: null, date: null }
    const week = (d * 7) / KCAL_PER_KG
    if (w - week <= target) { days += Math.ceil(((w - target) / week) * 7); w = target } else { w -= week; days += 7 }
  }
  return { ...base, never: false, days, date: dayKey(new Date(parseDay(todayKey).getTime() + days * DAY)) }
}

// A weight as it was typed: two decimals kept, a trailing zero dropped (97.15, 97.1, 97.0)
export const r2 = (n) => Math.round(+n * 100) / 100
export const fmtKg = (n) => r2(n).toFixed(2).replace(/0$/, '')

export const prettyDate = (k) => parseDay(k).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

// ───────── Workouts ─────────
// MET values from the Compendium of Physical Activities. Calories are net
// (MET − 1) × kg × hours, because resting burn is already in the budget.
// kind: 'min' (minutes) · 'sec' (seconds) · 'reps' (sets × reps) · 'weights' (sets × reps × kg)
export const WORKOUTS = [
  { id: 'jacks', label: 'Jumping jacks', emoji: '⭐', kind: 'reps', met: 8.0, secPerRep: 1.2 },
  { id: 'squats', label: 'Squats', emoji: '🦵', kind: 'reps', met: 5.0, secPerRep: 3 },
  { id: 'pushups', label: 'Push-ups', emoji: '💪', kind: 'reps', met: 8.0, secPerRep: 2.5 },
  { id: 'situps', label: 'Sit-ups', emoji: '🔄', kind: 'reps', met: 3.8, secPerRep: 3 },
  // whole-session values from the Compendium: resistance training (rests included) 3.5, moderate circuit training 4.3
  { id: 'custom', label: 'Exercise', emoji: '✅', kind: 'min', met: 3.5 },
  { id: 'strength', label: 'Strength training', emoji: '🏋️', kind: 'min', met: 3.5 },
  { id: 'circuit', label: 'Circuit training', emoji: '⚡', kind: 'min', met: 4.3 },
  { id: 'mobility', label: 'Mobility', emoji: '🌊', kind: 'min', met: 2.8 }, // Compendium: stretching, light calisthenics
  { id: 'bridge', label: 'Glute bridges', emoji: '🍑', kind: 'reps', met: 3.8, secPerRep: 3 },
  { id: 'lunges', label: 'Lunges', emoji: '🚶', kind: 'reps', met: 3.8, secPerRep: 3 },
  { id: 'burpees', label: 'Burpees', emoji: '🔥', kind: 'reps', met: 8.0, secPerRep: 5 },
  { id: 'climbers', label: 'Mountain climbers', emoji: '⛰️', kind: 'reps', met: 8.0, secPerRep: 1 },
  { id: 'highknees', label: 'High knees', emoji: '🏃', kind: 'reps', met: 8.0, secPerRep: 0.7 },
  { id: 'dumbbells', label: 'Dumbbells', emoji: '🏋️', kind: 'weights', met: 3.5, secPerRep: 3 },
  { id: 'hang', label: 'Dead hang', emoji: '🙌', kind: 'sec', met: 2.8 },
  { id: 'plank', label: 'Plank', emoji: '📏', kind: 'sec', met: 3.8 },
  { id: 'rope', label: 'Skipping rope', emoji: '🪢', kind: 'min', met: 12.3 },
  { id: 'hiit', label: 'HIIT', emoji: '⚡', kind: 'min', met: 8.0 },
  { id: 'cycling', label: 'Cycling', emoji: '🚴', kind: 'min', met: 6.8 },
  { id: 'swim', label: 'Swimming', emoji: '🏊', kind: 'min', met: 5.8 },
  { id: 'padel', label: 'Padel / tennis', emoji: '🎾', kind: 'min', met: 6.0 },
  { id: 'football', label: 'Football', emoji: '⚽', kind: 'min', met: 7.0 },
  { id: 'stairs', label: 'Stairs (brisk)', emoji: '🪜', kind: 'min', met: 8.8 },
  { id: 'yoga', label: 'Yoga / stretching', emoji: '🧘', kind: 'min', met: 2.5 },
  { id: 'dance', label: 'Dancing', emoji: '💃', kind: 'min', met: 5.0 },
]

// Active time in minutes for a logged workout.
export function workoutMinutes(w) {
  const def = WORKOUTS.find((x) => x.id === w.type)
  if (!def) return 0
  if (def.kind === 'min') return +w.min || 0
  if (def.kind === 'sec') return ((+w.sec || 0) * (+w.sets || 1)) / 60
  // weight training counts the rests between sets too (see workoutKcal)
  const rest = def.kind === 'weights' && +w.rest > 0 ? (+w.sets || 1) * +w.rest : 0
  return ((+w.sets || 1) * (+w.reps || 0) * def.secPerRep + rest) / 60
}

export function workoutKcal(w, weightKg) {
  const def = WORKOUTS.find((x) => x.id === w.type)
  if (!def) return 0
  // An entry can carry its own effort level (custom exercises and routine items).
  // Dumbbells from the quick form: like every other weighted workout, the whole time counts,
  // rests included, at the Compendium's 3.5 MET for resistance training (these carry `rest`).
  // Entries logged before that was unified keep their old sum (work time only, graded by the
  // weight), so past days don't change.
  const met = +w.met > 0 ? +w.met : def.id === 'dumbbells' && !(+w.rest > 0) ? (+w.kg >= 10 ? 6.0 : +w.kg >= 5 ? 5.0 : 3.5) : def.met
  return Math.round(Math.max(0, met - 1) * (+weightKg || 70) * (workoutMinutes(w) / 60))
}

export function describeWorkout(w) {
  const def = WORKOUTS.find((x) => x.id === w.type)
  if (!def) return ''
  if (w.note) return w.note
  if (def.kind === 'min') return `${w.min} min`
  if (def.kind === 'sec') return `${w.sets > 1 ? `${w.sets} × ` : ''}${w.sec} s`
  if (def.kind === 'weights') return `${w.sets} × ${w.reps} reps @ ${w.kg} kg each` // the Dumbbells form asks for the weight per dumbbell
  return `${w.sets > 1 ? `${w.sets} × ` : ''}${w.reps} reps`
}

// ───────── BMI ─────────
// standard: 'who' (international) or 'asian' (WHO expert consultation for Asian populations)
export function bmiInfo(weightKg, heightCm, standard = 'who') {
  const w = +weightKg, h = +heightCm / 100
  if (!(w > 0 && h > 0)) return null
  const bmi = w / (h * h)
  const asian = standard === 'asian'
  const top = asian ? 22.9 : 24.9
  // Asian cut-offs are described by WHO as risk levels rather than weight labels
  const cat = bmi < 18.5 ? 'Underweight' : bmi <= top ? 'Healthy'
    : asian ? (bmi < 27.5 ? 'Increased risk' : 'High risk')
    : bmi < 30 ? 'Overweight' : 'Obese'
  const low = 18.5 * h * h, high = top * h * h, ideal = (asian ? 21 : 22) * h * h
  const toHealthy = Math.max(0, w - high), toIdeal = Math.max(0, w - ideal)
  return {
    bmi: Math.round(bmi * 10) / 10, cat, low: Math.round(low * 10) / 10, high: Math.round(high * 10) / 10,
    ideal: Math.round(ideal * 10) / 10, toHealthy: Math.round(toHealthy * 10) / 10, toIdeal: Math.round(toIdeal * 10) / 10,
    weeksToHealthy: Math.ceil(toHealthy / 0.5), weeksToIdeal: Math.ceil(toIdeal / 0.5),
    top, idealBmi: asian ? 21 : 22, asian, cuts: asian ? [18.5, 23, 27.5] : [18.5, 25, 30],
  }
}

// ───────── Goal-date recommendations ─────────
// With the person's profile, the choices fit them: paces are a share of body weight (a quarter,
// a half and three quarters of 1% a week, the usual safe range), and nothing is offered that
// their budget can't deliver. The budget never goes under the safe minimum, so the fastest real
// pace is (maintenance − minimum) a day; anything above that becomes one honest "Fastest" choice
// instead of a date they would never reach.
export function recommendDates(currentKg, targetKg, from = new Date(), profile = null) {
  const toLose = (+currentKg || 0) - (+targetKg || 0)
  if (!(toLose > 0)) return []
  const step = (r) => Math.max(0.1, Math.round(r * 20) / 20)
  const bd = profile ? breakdown({ ...profile, weight: +currentKg }) : null
  let opts = [
    { id: 'gentle', label: 'Gentle', rate: bd ? step(Math.min(1, +currentKg * 0.0025)) : 0.25, note: 'Easiest to keep' },
    { id: 'steady', label: 'Steady', rate: bd ? step(Math.min(1, +currentKg * 0.005)) : 0.5, note: 'Recommended', best: true },
    { id: 'faster', label: 'Faster', rate: bd ? step(Math.min(1, +currentKg * 0.0075)) : 0.75, note: 'Needs discipline' },
  ]
  if (bd) {
    const most = Math.floor((Math.min(SAFE_MAX_DEFICIT, bd.tdee - bd.floor) * 7 / KCAL_PER_KG) * 20) / 20 // kg a week, rounded down
    if (most >= 0.1 && opts.some((o) => o.rate > most)) {
      opts = opts.filter((o) => o.rate < most)
      opts.push({ id: 'most', label: 'Fastest', rate: most, note: 'The most your budget safely allows', best: !opts.some((o) => o.best) })
    }
  }
  return opts.map((o) => {
    const weeks = Math.ceil(toLose / o.rate)
    const d = new Date(from); d.setDate(d.getDate() + weeks * 7)
    return { ...o, weeks, date: dayKey(d) }
  })
}

// ───────── Streak: days in a row within budget (before today, plus today once closed) ─────────
// A forgiving streak: life happens, so one off day in any 7 never breaks it. Nothing to earn or
// spend; an off day (over budget or not logged) is simply let go. Vacation days pause it.
export function streakInfo(entries, budgetFor, todayKey, includeToday, isBreak) {
  const byDay = {}
  for (const e of entries) byDay[e.day] = (byDay[e.day] || 0) + e.kcal
  const first = Object.keys(byDay).sort()[0]
  const out = { days: 0, covered: [] }
  if (!first) return out
  const end = parseDay(todayKey)
  if (!includeToday) end.setDate(end.getDate() - 1)
  const d = parseDay(first)
  const start = new Date(end); start.setDate(start.getDate() - 365)
  if (d < start) d.setTime(start.getTime())
  let n = 0, covered = [], lastOff = null
  for (; d <= end; d.setDate(d.getDate() + 1)) {
    const k = dayKey(d)
    if (isBreak?.(k)) continue
    const b = budgetFor(k)
    const good = k in byDay && b != null && byDay[k] <= b
    if (good) n++
    else if (n > 0 && (!lastOff || (parseDay(k) - parseDay(lastOff)) / 864e5 >= 7)) { covered.push(k); lastOff = k }
    else { n = 0; covered = []; lastOff = null }
  }
  return { days: n, covered }
}
export function streak(entries, budgetFor, todayKey, includeToday, isBreak) {
  return streakInfo(entries, budgetFor, todayKey, includeToday, isBreak).days
}

// ───────── Your day: wake-up and bedtime ─────────
// The app's day is the calendar day: it changes at midnight, the same as the phone's clock.
// 'HH:MM' → minutes; anything missing or malformed → null so the defaults apply
const toMin = (hhmm) => { if (!/^\d{1,2}:\d{2}$/.test(String(hhmm ?? ''))) return null; const [h, m] = hhmm.split(':').map(Number); return h * 60 + m }
const nowMin = (d) => d.getHours() * 60 + d.getMinutes()
export const DEFAULT_WAKE = '06:30'
export const DEFAULT_BED = '22:30'

export function logicalDayKey(_p, now = new Date()) {
  return dayKey(now)
}

// Evening windows run from shortly before bedtime until midnight. If bedtime is after
// midnight, they use the last stretch of the evening so they still belong to the day being closed.
const eveningFrom = (p, lead, fallback) => {
  const bed = toMin(p?.bedTime) ?? toMin(DEFAULT_BED)
  const start = (bed - lead + 1440) % 1440
  return start < 720 ? fallback : start
}

// From an hour before bedtime: time to close the day.
export function isWindDown(p, now = new Date()) {
  return nowMin(now) >= eveningFrom(p, 60, 23 * 60)
}

// From 15 minutes before bedtime: the app offers to close the day by itself.
export function isBedtime(p, now = new Date()) {
  return nowMin(now) >= eveningFrom(p, 15, 23 * 60 + 45)
}

// Sleep: stored on the day you woke up as { bed: 'HH:MM', wake: 'HH:MM' }.
// Adults need at least 7 hours a night (American Academy of Sleep Medicine / Sleep Research Society).
export const SLEEP_TARGET = 7
export function sleepHours(s) {
  if (!s?.bed || !s?.wake) return null
  const [bh, bm] = s.bed.split(':').map(Number), [wh, wm] = s.wake.split(':').map(Number)
  let mins = wh * 60 + wm - (bh * 60 + bm)
  if (mins <= 0) mins += 24 * 60
  return mins / 60
}
export function fmtSleep(h) {
  if (h == null) return '—'
  const total = Math.round(h * 60)
  return `${Math.floor(total / 60)} h${total % 60 ? ` ${total % 60} min` : ''}`
}

// ───────── Maintenance ─────────
// Normal day-to-day weight swings are about ±1–2 kg (water, food, salt), so a
// maintained weight is judged against a ±1.5 kg band around the weight you chose to keep.
export const MAINTAIN_BAND = 1.5
export function maintainStatus(p) {
  const keep = +p.maintainWeight, w = +p.weight
  if (p.goal !== 'maintain' || !(keep > 0) || !(w > 0)) return null
  const diff = Math.round((w - keep) * 10) / 10
  return { keep, low: keep - MAINTAIN_BAND, high: keep + MAINTAIN_BAND, diff, status: diff > MAINTAIN_BAND ? 'above' : diff < -MAINTAIN_BAND ? 'below' : 'in' }
}

// How hard a weekly loss rate is. Common guidance: 0.25–0.5 kg a week is steady,
// up to about 1 kg (or 1% of body weight) is the safe upper limit, beyond that is extreme.
export function paceFor(kgPerWeek, weightKg) {
  const pct = weightKg > 0 ? (kgPerWeek / weightKg) * 100 : 0
  if (kgPerWeek <= 0) return 'none'
  if (kgPerWeek <= 0.5) return 'steady'
  if (kgPerWeek <= 1 && pct <= 1) return 'fast'
  return 'extreme'
}

// Is the target itself healthy for this height? Below BMI 18.5 is underweight.
export function targetCheck(targetKg, heightCm) {
  const h = +heightCm / 100, t = +targetKg
  if (!(h > 0 && t > 0)) return null
  const bmi = t / (h * h)
  return { bmi: Math.round(bmi * 10) / 10, tooLow: bmi < 18.5, lowest: Math.ceil(18.5 * h * h * 10) / 10 }
}

// ───────── Weight trend ─────────
// Daily weight swings 1–2 kg from water and salt. The trend is the average of the
// weigh-ins in the 7 days up to each point, which shows the real direction.
export function weightTrend(pts) {
  const DAY = 86400000
  return pts.map((p) => {
    const win = pts.filter((q) => q.t <= p.t && q.t > p.t - 7 * DAY)
    return { ...p, trend: Math.round((win.reduce((a, q) => a + q.w, 0) / win.length) * 100) / 100 }
  })
}

const addDays = (key, n) => { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d + n)) }

// ───────── Weekly check-in ─────────
// Summary of the 7 days before todayKey (so Sunday morning reviews the week just finished).
export function weekSummary({ entries, profile, budgetFor, todayKey }) {
  const keys = Array.from({ length: 7 }, (_, i) => addDays(todayKey, i - 7))
  const days = profile.days ?? {}
  let logged = 0, within = 0, saved = 0, workouts = 0, sleepSum = 0, sleepN = 0, habitDone = 0
  const bars = []
  for (const k of keys) {
    const items = entries.filter((e) => e.day === k)
    let net = null
    if (items.length) {
      logged++
      net = (budgetFor(k) ?? 0) - items.reduce((a, e) => a + e.kcal, 0)
      saved += net
      if (net >= 0) within++
    }
    bars.push({ k, net, vac: !!days[k]?.vac })
    workouts += days[k]?.workouts?.length ?? 0
    const sh = sleepHours(days[k]?.sleep)
    if (sh != null) { sleepSum += sh; sleepN++ }
    habitDone += (profile.habits ?? []).filter((id) => days[k]?.habits?.[id]).length
  }
  const pts = Object.entries(days).filter(([, d]) => +d?.weight > 0).map(([k, d]) => ({ k, t: parseDay(k).getTime(), w: +d.weight })).sort((a, b) => a.t - b.t)
  const tr = weightTrend(pts)
  const end = tr.filter((p) => p.k < todayKey).at(-1), start = tr.filter((p) => p.k < keys[0]).at(-1) ?? tr.find((p) => p.k >= keys[0])
  const weightChange = end && start && end.k !== start.k ? Math.round((end.trend - start.trend) * 10) / 10 : null
  return {
    from: keys[0], to: keys[6], logged, within, saved: Math.round(saved), workouts,
    sleepAvg: sleepN ? sleepSum / sleepN : null, weightChange,
    habitDone, habitPossible: (profile.habits ?? []).length * 7,
    bars, best: bars.filter((b) => b.net != null && b.net >= 0).sort((a, b) => b.net - a.net)[0] ?? null,
  }
}

// ───────── Weigh-in check-in ─────────
// Everything shown after a weigh-in: where you are, how the trend is moving, and one
// calm next step. Judged on the 7-day trend, never on a single day's number.
export function weighInReport(profile, todayKey) {
  const DAY = 86400000
  const pts = weightTrend(Object.entries(profile.days ?? {}).filter(([k, d]) => +d?.weight > 0 && k <= todayKey)
    .map(([k, d]) => ({ k, t: parseDay(k).getTime(), w: +d.weight })).sort((a, b) => a.t - b.t))
  const now = pts.at(-1)
  if (!now || now.k !== todayKey) return null
  const prev = pts.at(-2) ?? null, first = pts[0]
  const r1 = (n) => Math.round(n * 10) / 10
  const sincePrev = prev ? r1(now.w - prev.w) : null
  const start = startOf(profile) ?? { w: first.w, k: first.k }
  const total = pts.length > 1 || start.w !== first.w ? r1(now.trend - start.w) : null
  // pace from the trend over the last 2–4 weeks (needs at least 7 days of history)
  const base = pts.find((p) => p.t >= now.t - 28 * DAY)
  const span = (now.t - base.t) / DAY
  const perWeek = span >= 7 ? Math.round(((now.trend - base.trend) / span) * 7 * 100) / 100 : null
  const maintaining = profile.goal === 'maintain'
  const target = !maintaining && +profile.targetWeight > 0 ? +profile.targetWeight : null
  const toGo = target ? r1(Math.max(0, now.w - target)) : null
  const done = target ? goalProgress(profile, now.w) : null
  const eta = target && toGo > 0 && perWeek != null && perWeek < -0.05 ? dayKey(new Date(now.t + (toGo / -perWeek) * 7 * DAY)) : null
  const ms = maintainStatus({ ...profile, weight: now.w })
  const bmi = bmiInfo(now.w, profile.height, profile.bmiStandard ?? 'who')
  const pctWeek = perWeek != null ? (-perWeek / now.w) * 100 : 0

  let headline, tip, tone = 'good'
  if (pts.length === 1) {
    headline = 'This is your starting line.'
    tip = profile.weighFreq === 'weekly'
      ? 'Weigh in on the same day each week, first thing in the morning, after the bathroom and before eating. Your trend shows from the second week.'
      : 'Weigh in at the same time each morning, after the bathroom and before eating. After a week you’ll see your real trend.'
  } else if (maintaining && ms) {
    if (ms.status === 'in') { headline = `Holding steady around ${ms.keep} kg.`; tip = 'Nothing to change. Small ups and downs inside your range are just water and meals.' }
    else if (ms.status === 'above') { headline = `A little above your range (+${ms.diff} kg).`; tip = 'Check it against the next few mornings first. If it stays, a couple of lighter dinners and a daily walk usually bring it back.'; tone = 'care' }
    else { headline = `Below your range (${ms.diff} kg).`; tip = 'If this wasn’t planned, eat up to your full budget. Add a snack with protein.'; tone = 'care' }
  } else if (target && toGo === 0) {
    headline = `You’ve reached ${target} kg. Well done! 🎉`
    tip = 'Switch your goal to Maintain in Settings so your budget rises to keep you here.'
  } else if (perWeek == null) {
    headline = sincePrev <= 0 ? 'Off to a good start.' : 'Early days. One number means very little.'
    tip = profile.weighFreq === 'weekly' ? 'See you at next week’s weigh-in. Your pace appears after a couple of weeks.' : 'Keep weighing in each morning. Your trend and pace appear after a week.'
  } else if (-perWeek > 1 || (pctWeek > 1 && span >= 14)) { // over 1 kg a week, or over 1% a week once the first-fortnight water loss has passed
    headline = 'You’re losing quickly.'
    tip = 'Faster isn’t better. Eat up to your budget, include protein at each meal, and keep your strength sessions so you lose fat, not muscle.'
    tone = 'care'
  } else if (perWeek <= -0.2) {
    headline = sincePrev > 0 ? 'Up a little today, but your trend is still going down.' : 'Your trend is going down. This is working.'
    tip = sincePrev > 0 ? 'A day-to-day rise like this is water and salt, not fat. Nothing to change.' : 'Keep doing what you’re doing. Steady beats fast.'
  } else if (perWeek < 0.15) {
    headline = span >= 14 ? 'Your weight has levelled off for now.' : 'Holding about steady this week.'
    tip = span >= 14 ? 'Plateaus are a normal part of losing weight. Two things to try: measure your rice and cooking oil for a few days, and add a 10-minute walk after meals.' : 'One flat week is normal. Give it another week before changing anything.'
    tone = span >= 14 ? 'care' : 'good'
  } else {
    headline = 'Your trend has drifted up a little.'
    tip = 'No need to make up for it. Log everything for the next three days, including drinks and bites, and the picture usually becomes clear.'
    tone = 'care'
  }
  return { w: now.w, trend: now.trend, count: pts.length, prevW: prev?.w ?? null, sincePrev, total, since: start.k ?? null, perWeek, target, toGo, done, eta, ms, bmi, headline, tip, tone, budget: dailyBudget({ ...profile, weight: now.w }) }
}

// What a linked partner can see. Effort always; weight progress only if you switch it on,
// and then only the change and % to goal, never the weight itself.
export function partnerProgress({ entries, profile, budgetFor, todayKey }) {
  const w = weekSummary({ entries, profile, budgetFor, todayKey })
  const out = { weekWithin: w.within, weekLogged: w.logged, weekWorkouts: w.workouts }
  if (profile.shareWeight) {
    const pts = weightTrend(Object.entries(profile.days ?? {}).filter(([, d]) => +d?.weight > 0).map(([k, d]) => ({ k, t: parseDay(k).getTime(), w: +d.weight })).sort((a, b) => a.t - b.t))
    if (pts.length > 1) {
      const last = pts.at(-1), start = startOf(profile) ?? pts[0], g = goalProgress(profile, last.w)
      out.kgChange = Math.round((last.trend - start.w) * 10) / 10
      out.goalPct = g == null ? null : Math.round(g * 100)
    }
  }
  return out
}

// ───────── Real calorie deficit ─────────
// What the body used (maintenance at rest ×1.2, plus logged steps and workouts) minus what was eaten.
// Unlike "under budget", this includes the planned deficit already built into the budget,
// so it's the number that actually drives fat loss. Days with no food logged are left out.
export function deficitDays({ entries, profile, keys, todayKey }) {
  const b = breakdown(profile)
  if (!b) return null
  return keys.map((k) => {
    const items = entries.filter((e) => e.day === k)
    if (!items.length) return { key: k, deficit: null, today: k === todayKey }
    const used = b.tdee + earned(profile.days?.[k], profile.weight).total
    const ate = items.reduce((a, e) => a + e.kcal, 0)
    return { key: k, deficit: Math.round(used - ate), used: Math.round(used), ate, today: k === todayKey }
  })
}

// ───────── Expected vs actual weight ─────────
// Compares the fat the deficit says you should have lost with what the scale shows, using the
// average of the first and last week of weigh-ins (single weigh-ins swing with water).
// After 3+ weeks with good logging, a clear gap means your real maintenance differs from the
// formula, so it suggests a correction (applied via profile.tdeeAdjust).
export function weightCheck({ profile, entries, todayKey, windowDays = 42 }) {
  const DAY = 86400000
  const t = (k) => new Date(k + 'T12:00').getTime()
  const start0 = t(todayKey) - windowDays * DAY
  // The first week of eating less sheds water as well as fat (often a kilo or more), which says
  // nothing about how much you burn. Counting it would make it look like you burn more than you
  // do, and suggest a bigger budget. So the check starts a week after your very first weigh-in.
  const firstEver = Object.entries(profile.days ?? {}).filter(([, d]) => +d?.weight > 0).map(([k]) => t(k)).sort((a, b) => a - b)[0]
  const from = Math.max(start0, firstEver != null ? firstEver + 7 * DAY : start0)
  const pts = Object.entries(profile.days ?? {})
    .filter(([k, d]) => +d?.weight > 0 && t(k) >= from && t(k) <= t(todayKey))
    .map(([k, d]) => ({ k, t: t(k), w: +d.weight }))
    .sort((a, b) => a.t - b.t)
  const need = { weighIns: 2, days: 10 }
  if (pts.length < 2) return { ready: false, weighIns: pts.length, need }
  const span = Math.round((pts.at(-1).t - pts[0].t) / DAY)
  if (span < need.days) return { ready: false, weighIns: pts.length, span, need }
  const avg = (xs) => xs.reduce((a, p) => a + p.w, 0) / xs.length
  const firstPts = pts.filter((p) => p.t < pts[0].t + 7 * DAY), lastPts = pts.filter((p) => p.t > pts.at(-1).t - 7 * DAY)
  const first = avg(firstPts), last = avg(lastPts)
  // each average sits at the middle of its weigh-ins, so the change between them happened over
  // the days between those two middles (not the whole span, which would expect too much loss)
  const mid = (xs) => xs.reduce((a, p) => a + p.t, 0) / xs.length
  const between = Math.max(1, (mid(lastPts) - mid(firstPts)) / DAY)
  // the deficit over the same days (first weigh-in up to the day before the last)
  const keys = Array.from({ length: span }, (_, i) => dayKey(new Date(pts[0].t + i * DAY)))
  const rows = deficitDays({ entries, profile, keys, todayKey }) ?? []
  const known = rows.filter((r) => r.deficit != null)
  const coverage = keys.length ? known.length / keys.length : 0
  if (coverage < 0.5) return { ready: false, weighIns: pts.length, span, coverage, need, reason: 'logging' }
  const perDay = known.reduce((a, r) => a + r.deficit, 0) / known.length // days not logged are assumed average
  const expected = (perDay * between) / KCAL_PER_KG
  const actual = first - last
  const gap = actual - expected // + = losing faster than expected
  const close = Math.abs(gap) <= Math.max(0.3, Math.abs(expected) * 0.3)
  // suggest a correction only with enough evidence, and not again within 2 weeks of the last one
  const recent = profile.tdeeAdjustAt && t(todayKey) - t(profile.tdeeAdjustAt) < 14 * DAY
  const shift = Math.round(((gap * KCAL_PER_KG) / between) / 10) * 10
  const suggest = !close && !recent && span >= 21 && coverage >= 0.7 && Math.abs(shift) >= 80
    ? Math.max(-400, Math.min(250, shift)) : 0 // raising a budget is the riskier mistake, so that side is capped lower
  return {
    ready: true, span, coverage, weighIns: pts.length, from: pts[0].k, to: pts.at(-1).k,
    expected: Math.round(expected * 100) / 100, actual: Math.round(actual * 100) / 100, gap: Math.round(gap * 100) / 100,
    status: close ? 'on-track' : gap > 0 ? 'faster' : 'slower', suggest,
  }
}

// ───────── Starting weight ─────────
// The weight you started from: the one you set, or else your first weigh-in.
export function startOf(profile) {
  if (+profile.startWeight > 0) return { w: +profile.startWeight, k: profile.startWeightDate ?? null }
  const first = Object.entries(profile.days ?? {}).filter(([, d]) => +d?.weight > 0).sort(([a], [b]) => (a < b ? -1 : 1))[0]
  return first ? { w: +first[1].weight, k: first[0] } : null
}

// How far along the goal you are, the same everywhere it's shown: from your starting weight
// (the one you set, or your first weigh-in) to the target. null when there's no loss goal.
export function goalProgress(profile, nowKg) {
  const start = startOf(profile), target = profile.goal !== 'maintain' ? +profile.targetWeight : 0
  if (!start || !(target > 0) || !(start.w > target) || !(nowKg > 0)) return null
  return Math.min(1, Math.max(0, (start.w - nowKg) / (start.w - target)))
}

// ───────── Weigh-in schedule ─────────
// profile.weighFreq: 'daily' (default) or 'weekly' with profile.weighDay (0 = Sunday … 6 = Saturday).
// Weekly: the weigh-in is due on that day; if it's missed, it stays due until the next weigh-in.
export function weighDue(profile, todayKey) {
  if (profile.weighFreq !== 'weekly') return { due: true, weekly: false }
  const day = +(profile.weighDay ?? 5)
  const t = parseDay(todayKey)
  const back = (t.getDay() - day + 7) % 7 // days since the last weigh day (0 = today)
  const lastDue = dayKey(new Date(t.getFullYear(), t.getMonth(), t.getDate() - back))
  const done = Object.entries(profile.days ?? {}).some(([k, d]) => +d?.weight > 0 && k >= lastDue && k <= todayKey)
  const next = dayKey(new Date(t.getFullYear(), t.getMonth(), t.getDate() + (back === 0 && done ? 7 : 7 - back)))
  return { weekly: true, due: !done, late: !done && back > 0, next, dayName: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][day] }
}

// ───────── Sleep insights ─────────
// Consistency (how much bedtimes vary), sleep debt against 7 h, and how short nights relate
// to the next day's eating. Only shown when there's enough data to say something fair.
export function sleepInsights({ profile, entries, keys }) {
  const nights = keys.map((k) => ({ k, s: profile.days?.[k]?.sleep, h: sleepHours(profile.days?.[k]?.sleep) })).filter((n) => n.h != null)
  if (nights.length < 3) return null
  // bedtimes as minutes from 18:00, so 23:30 and 00:30 are an hour apart, not 23 hours
  const bed = nights.map((n) => { const [h, m] = n.s.bed.split(':').map(Number); return ((h * 60 + m) - 18 * 60 + 24 * 60) % (24 * 60) })
  const spread = Math.max(...bed) - Math.min(...bed) // minutes between earliest and latest bedtime
  const debt = Math.round(nights.reduce((a, n) => a + Math.max(0, SLEEP_TARGET - n.h), 0) * 10) / 10
  // the night's sleep is logged on the morning it ended, so it goes with that same day's food
  const ate = (k) => { const xs = entries.filter((e) => e.day === k); return xs.length ? xs.reduce((a, e) => a + e.kcal, 0) : null }
  const short = nights.filter((n) => n.h < 6).map((n) => ate(n.k)).filter((v) => v != null)
  const rested = nights.filter((n) => n.h >= SLEEP_TARGET).map((n) => ate(n.k)).filter((v) => v != null)
  const avg = (xs) => xs.reduce((a, v) => a + v, 0) / xs.length
  const effect = short.length >= 2 && rested.length >= 2 ? Math.round((avg(short) - avg(rested)) / 10) * 10 : null
  return { nights: nights.length, spread, debt, effect }
}

// Foods you've logged, one per name, newest first, as one serving ("Coffee ×2" → Coffee at half the kcal)
const QTY = { '½': 0.5, '1½': 1.5 }
export function usualFoods(entries, limit = 60) {
  const seen = new Set()
  const out = []
  for (const e of entries ?? []) {
    const m = /\s×(½|1½|\d+)$/.exec(String(e.name ?? ''))
    const name = String(e.name ?? '').replace(/\s×(½|1½|\d+)$/, '').trim()
    const k = name.toLowerCase()
    if (!name || seen.has(k) || !(e.kcal >= 0)) continue
    seen.add(k)
    const q = m ? QTY[m[1]] ?? +m[1] : 1
    out.push({ name: name.slice(0, 120), kcal: Math.round(e.kcal / (q || 1)), ...(e.cat ? { cat: e.cat } : {}), ...(e.full > 0 ? { full: e.full } : {}), ...(e.serving ? { serving: e.serving } : {}), ...macrosOf(e, 1 / (q || 1)) })
    if (out.length >= limit) break
  }
  return out
}


// "Your usual": the food you log most for this meal (last 30 days, at least twice),
// as one serving, unless it's already logged in this meal today.
export function usualFor(entries, meal, todayKey, todays = []) {
  const from = dayKey(new Date(parseDay(todayKey).getTime() - 30 * 864e5))
  const strip = (n) => String(n ?? '').replace(/\s×(½|1½|\d+)$/, '').trim()
  const qty = (n) => { const m = /\s×(½|1½|\d+)$/.exec(String(n ?? '')); return m ? ({ '½': 0.5, '1½': 1.5 })[m[1]] ?? +m[1] : 1 }
  const tally = new Map()
  for (const e of entries ?? []) {
    if (e.meal !== meal || !e.day || e.day < from || e.day >= todayKey || e.photo) continue
    const name = strip(e.name), k = name.toLowerCase()
    if (!name) continue
    const t = tally.get(k) ?? { name, kcal: Math.round(e.kcal / (qty(e.name) || 1)), cat: e.cat, n: 0, days: new Set() }
    t.days.add(e.day); t.n = t.days.size
    tally.set(k, t)
  }
  const done = new Set(todays.filter((e) => e.meal === meal).map((e) => strip(e.name).toLowerCase()))
  const best = [...tally.values()].filter((t) => t.n >= 2 && !done.has(t.name.toLowerCase())).sort((a, b) => b.n - a.n)[0]
  return best ? { name: best.name, kcal: best.kcal, cat: best.cat, meal, times: best.n } : null
}

// ───────── Sleep coach ─────────
const hm = (t) => { const [h, m] = String(t).split(':').map(Number); return h * 60 + m }
const clock = (mins) => { const m = ((Math.round(mins / 5) * 5) % 1440 + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}` }
const eve = (t) => (hm(t) - 18 * 60 + 1440) % 1440 // minutes after 18:00, so 23:30 and 00:30 sit an hour apart
const median = (xs) => { const s = [...xs].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2 }
export const clockOf = clock

// What your recent nights say, and a plan for tonight built back from when you get up.
// keys: recent days, oldest first (a night's sleep is stored on the morning it ended).
export function sleepCoach({ profile, entries, keys }) {
  const nights = keys.map((k) => ({ k, s: profile.days?.[k]?.sleep, h: sleepHours(profile.days?.[k]?.sleep) })).filter((n) => n.h != null)
  if (nights.length < 3) return null
  const avg = nights.reduce((a, n) => a + n.h, 0) / nights.length
  const beds = nights.map((n) => eve(n.s.bed)), wakes = nights.map((n) => hm(n.s.wake))
  const usualBed = median(beds) + 18 * 60, usualWake = median(wakes)
  const spread = Math.max(...beds) - Math.min(...beds)
  // weekend mornings (Saturday, Sunday) against weekday ones
  const dow = (k) => new Date(k + 'T12:00').getDay()
  const we = nights.filter((n) => [0, 6].includes(dow(n.k))).map((n) => hm(n.s.wake)), wd = nights.filter((n) => ![0, 6].includes(dow(n.k))).map((n) => hm(n.s.wake))
  const lieIn = we.length && wd.length ? Math.round(median(we) - median(wd)) : 0
  // eating close to bed: the last thing logged the evening before, against that night's bedtime
  let late = 0, checked = 0
  for (const n of nights) {
    const morning = new Date(n.k + 'T00:00').getTime()
    const b = hm(n.s.bed)
    const bedAt = morning + (b >= 12 * 60 ? b - 1440 : b) * 60000
    const before = (entries ?? []).filter((e) => e.ts && e.ts <= bedAt && e.ts > bedAt - 8 * 3600e3 && (+e.kcal || 0) >= 150)
    if (!before.length) continue
    checked++
    if (bedAt - Math.max(...before.map((e) => e.ts)) < 2 * 3600e3) late++
  }
  // tonight, worked back from the usual wake-up: enough time in bed for the target plus about 20 minutes to drop off
  const need = SLEEP_TARGET * 60 + 30
  // both on one evening-to-morning scale (22:20 = 1340, 00:30 = 1470); never later than you already manage
  const lightsOut = Math.min(usualWake - need + (usualWake - need < 12 * 60 ? 1440 : 0), usualBed)
  const out = ((lightsOut % 1440) + 1440) % 1440
  const plan = { wake: clock(usualWake), lightsOut: clock(out), windDown: clock(out - 45), dinner: clock(out - 150), caffeine: clock(out - 8 * 60) }
  const shift = Math.round((usualBed - lightsOut) / 5) * 5 // minutes earlier than the usual bedtime (0 = already fine)
  const tips = []
  if (avg < SLEEP_TARGET && shift >= 15) tips.push({ id: 'earlier', title: `Lights out by ${plan.lightsOut}`, text: `You average ${fmtSleep(avg)} and usually get to bed around ${clock(usualBed)}. Getting up at ${plan.wake} leaves room for ${SLEEP_TARGET} hours only if lights are out by ${plan.lightsOut}. Move ${shift > 30 ? '15 minutes earlier every few nights' : `${shift} minutes earlier`} until you’re there.` })
  else if (avg < SLEEP_TARGET) tips.push({ id: 'short', title: 'A little more time in bed', text: `You average ${fmtSleep(avg)}, under the ${SLEEP_TARGET} hours most adults need. An extra 20 to 30 minutes on either end is enough to close the gap.` })
  if (spread > 90) tips.push({ id: 'steady', title: 'Keep bedtime within an hour', text: `Your bedtimes ranged from ${clock(Math.min(...beds) + 18 * 60)} to ${clock(Math.max(...beds) + 18 * 60)}. A steady bedtime trains your body clock, and usually helps more than extra hours now and then.` })
  if (lieIn >= 75) tips.push({ id: 'weekend', title: 'Shorter weekend lie-ins', text: `You get up about ${lieIn < 60 ? `${lieIn} minutes` : fmtSleep(lieIn / 60)} later at weekends. That works like a small jet lag on Monday. Keeping it within an hour makes Sunday night easier.` })
  if (checked >= 3 && late / checked >= 0.5) tips.push({ id: 'late-food', title: `Finish eating by ${plan.dinner}`, text: `On ${late} of ${checked} nights you ate a meal within two hours of bed. A full stomach makes sleep lighter. Earlier dinners, or a smaller last meal, help.` })
  if (!tips.length) tips.push({ id: 'good', title: 'Your sleep looks steady', text: `You average ${fmtSleep(avg)} with regular bedtimes. Keep doing what you’re doing.` })
  return { nights: nights.length, avg, usualBed: clock(usualBed), usualWake: clock(usualWake), spread, lieIn, late, checked, plan, shift: Math.max(0, shift), tips }
}

// Always-true habits for better sleep (general guidance, not medical advice)
export const SLEEP_STRATEGIES = [
  ['☀️', 'Morning light', 'Get daylight within an hour of waking, even 10 minutes on a balcony. It sets your body clock for the night.'],
  ['☕', 'Caffeine cut-off', 'Coffee, tea, cola and energy drinks stay in your system for hours. Stop about 8 hours before bed.'],
  ['📵', 'Dim the last hour', 'Lower the lights and put the phone down for the last 45 to 60 minutes. Read, stretch or shower instead.'],
  ['❄️', 'Cool, dark, quiet', 'Most people sleep best in a cool room, around 18 to 22 °C, with blackout curtains or an eye mask.'],
  ['🍽️', 'Lighter, earlier dinner', 'Finish your last big meal 2 to 3 hours before bed. If you’re hungry later, keep it small.'],
  ['🏃', 'Move in the day', 'Regular exercise deepens sleep. Finish hard sessions at least an hour or two before bed.'],
  ['😴', 'Short naps only', 'If you nap, keep it under 30 minutes and before mid-afternoon.'],
  ['🛏️', 'Can’t sleep? Get up', 'After about 20 minutes awake, get up and do something calm in dim light, then try again. Lying there frustrated teaches your brain the bed is for worrying.'],
]

// ───────── Progress replay ─────────
// One row per day for the share video. Deliberately holds no calories: a day is 'on' (logged and
// within budget), 'over' (logged) or 'none'. Weight is only a change over the range, and optional.
export function replayDays({ entries, profile, budgetFor, keys }) {
  const spent = {}
  for (const e of entries) spent[e.day] = (spent[e.day] ?? 0) + e.kcal
  const days = keys.map((key) => {
    const log = profile?.days?.[key] ?? {}
    const b = budgetFor?.(key)
    const state = !(key in spent) ? 'none' : b == null || spent[key] <= b ? 'on' : 'over'
    return { key, state, steps: +log.steps || 0, workouts: (log.workouts ?? []).length, weight: +log.weight || null }
  })
  const weighed = days.filter((d) => d.weight)
  return {
    days,
    logged: days.filter((d) => d.state !== 'none').length,
    workouts: days.reduce((a, d) => a + d.workouts, 0),
    steps: days.reduce((a, d) => a + d.steps, 0),
    weightChange: weighed.length > 1 ? Math.round((weighed.at(-1).weight - weighed[0].weight) * 10) / 10 : null,
  }
}

// ───────── Macros (optional) ─────────
// Protein, carbs and fat in grams. All three or nothing; k scales them (half a portion, one of three…).
export function macrosOf(x, k = 1) {
  const out = {}
  for (const m of ['p', 'c', 'f']) {
    const v = Number(x?.[m])
    if (x?.[m] == null || x[m] === '' || !Number.isFinite(v) || v < 0 || v > 2000) return {}
    out[m] = Math.round(v * k * 10) / 10
  }
  return out
}
// Protein and carbs carry 4 kcal a gram, fat 9. Macros can add up to less than the food's calories
// (alcohol, fibre), but never to clearly more: those are wrong, so they're better left out.
export function macrosFit(x) {
  const m = macrosOf(x), kcal = Number(x?.kcal)
  if (!('p' in m) || !(kcal >= 0)) return true
  return m.p * 4 + m.c * 4 + m.f * 9 <= kcal * 1.3 + 25
}
// A day's totals, and how many of its foods carried macros at all
export function sumMacros(entries) {
  let p = 0, c = 0, f = 0, n = 0
  for (const e of entries) { const m = macrosOf(e); if ('p' in m) { p += m.p; c += m.c; f += m.f; n++ } }
  return { p: Math.round(p), c: Math.round(c), f: Math.round(f), n, of: entries.length }
}

// ───────── The week, not the day ─────────
// One bigger day matters very little; the last 7 days together are the honest picture. Returns the
// calories under (+) or above (−) budget across the logged days of the last 7, today included.
export function weekBalance(entries, budgetFor, todayKey) {
  const spent = {}
  for (const e of entries) spent[e.day] = (spent[e.day] ?? 0) + e.kcal
  const [y, m, d] = todayKey.split('-').map(Number)
  let net = 0, days = 0
  for (let i = 0; i < 7; i++) {
    const k = dayKey(new Date(y, m - 1, d - i))
    const b = budgetFor(k)
    if (!(k in spent) || b == null) continue
    net += b - spent[k]; days++
  }
  return { net: Math.round(net), days }
}

// ───────── What burned calories do ─────────
// profile.burnMode: 'all' (default) adds them to the day's budget, 'half' adds half (burn estimates
// run high), 'none' only tracks them, so the budget stays the same and moving deepens the deficit.
export const burnShare = (profile) => (profile?.burnMode === 'none' ? 0 : profile?.burnMode === 'half' ? 0.5 : 1)

// Daily macro targets (optional, in grams). `suggestMacros` is only a starting point:
// protein 1.6 g per kg of body weight, fat a quarter of the budget, carbs the rest.
export function suggestMacros(weightKg, budgetKcal) {
  if (!(weightKg > 0 && budgetKcal > 0)) return null
  const r5 = (v) => Math.round(v / 5) * 5
  const p = Math.min(r5(weightKg * 1.6), r5((budgetKcal * 0.4) / 4)) // never more than 40% of the budget
  const f = r5((budgetKcal * 0.25) / 9)
  const c = Math.max(0, r5((budgetKcal - p * 4 - f * 9) / 4))
  return { p, c, f }
}
export function macroGoal(profile) {
  const g = profile?.macroGoal
  const out = {}
  for (const k of ['p', 'c', 'f']) { const v = Math.round(Number(g?.[k])); if (v > 0 && v <= 1000) out[k] = v }
  return Object.keys(out).length ? out : null
}
