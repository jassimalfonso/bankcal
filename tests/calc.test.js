// Checks the app's maths against hand-worked values. Run with: npm test
import test from 'node:test'
import assert from 'node:assert/strict'
import * as c from '../src/calc.js'

const man = { sex: 'm', weight: 84, height: 173, age: 32, activity: 'sedentary', goal: 'lose05' }
const woman = { sex: 'f', weight: 62, height: 160, age: 32, activity: 'sedentary', goal: 'maintain' }

test('Mifflin-St Jeor BMR', () => {
  assert.equal(Math.round(c.bmr(man)), 1766) // 10×84 + 6.25×173 − 5×32 + 5
  assert.equal(Math.round(c.bmr(woman)), 1299) // 10×62 + 6.25×160 − 5×32 − 161
})

test('daily budget = BMR × activity − deficit, rounded to 10', () => {
  assert.equal(c.dailyBudget(man), 1570) // 1766×1.2 − 550 = 1569.7
  assert.equal(c.dailyBudget(woman), 1560) // 1299×1.2
  assert.equal(c.dailyBudget({ ...man, customBudget: 2000 }), 2000)
  assert.equal(c.dailyBudget({ sex: 'm' }), null)
})

test('budget never drops below the safe floor', () => {
  assert.equal(c.dailyBudget({ ...woman, weight: 45, height: 150, goal: 'lose05' }), 1200)
  assert.equal(c.dailyBudget({ ...man, weight: 55, height: 160, goal: 'lose05' }), 1500)
})

test('age from birthday, before and after the birthday', () => {
  assert.equal(c.ageOf({ birthDate: '1994-03-08' }, new Date(2026, 2, 7)), 31)
  assert.equal(c.ageOf({ birthDate: '1994-03-08' }, new Date(2026, 2, 8)), 32)
  assert.equal(c.isBirthday({ birthDate: '1994-03-08' }, '2026-03-08'), true)
})

test('plan: deficit from target weight and date, capped at 1000', () => {
  const p = c.plan({ targetWeight: 78, endDate: '2027-03-15' }, 84, '2026-11-15')
  assert.equal(p.daysLeft, 120)
  assert.equal(p.deficit, 385) // 6 kg × 7700 ÷ 120
  const fast = c.plan({ targetWeight: 70, endDate: '2026-12-15' }, 84, '2026-11-15')
  assert.equal(fast.tooFast, true)
  assert.equal(fast.deficit, 1000)
  assert.equal(c.plan({ targetWeight: 84, endDate: '2026-12-15' }, 84, '2026-11-15').reached, true)
})

test('activity deposits are net of resting burn', () => {
  assert.equal(c.earned({ steps: 3000 }, 84).total, 0) // baseline steps earn nothing
  assert.equal(c.earned({ steps: 10000 }, 84).steps, 259) // 7000 × 0.00044 × 84
  assert.equal(c.earned({ treadMin: 30, treadSpeed: 5.6 }, 84).tread, 139) // (4.3−1) × 84 × 0.5
  assert.equal(c.workoutKcal({ type: 'rope', min: 10 }, 84), 158) // (12.3−1) × 84 ÷ 6
  assert.equal(c.dailyBudget({ ...man, activity: 'active' }), c.dailyBudget(man)) // old activity setting no longer changes the base
})

test('BMI categories, international and Asian', () => {
  assert.equal(c.bmiInfo(84, 173).bmi, 28.1)
  assert.equal(c.bmiInfo(84, 173).cat, 'Overweight')
  assert.equal(c.bmiInfo(84, 173, 'asian').cat, 'High risk')
  assert.equal(c.bmiInfo(70, 173).cat, 'Healthy') // 23.4
  assert.equal(c.bmiInfo(70, 173, 'asian').cat, 'Increased risk')
  assert.equal(c.bmiInfo(50, 173).cat, 'Underweight')
})



test('sleep hours across midnight', () => {
  assert.equal(c.sleepHours({ bed: '22:30', wake: '06:30' }), 8)
  assert.equal(c.sleepHours({ bed: '01:15', wake: '07:00' }), 5.75)
  assert.equal(c.fmtSleep(5.75), '5 h 45 min')
  assert.equal(c.sleepHours({}), null)
})

test('streak counts consecutive days within budget', () => {
  const e = [{ day: '2026-11-14', kcal: 1500 }, { day: '2026-11-13', kcal: 1800 }, { day: '2026-11-12', kcal: 2500 }]
  assert.equal(c.streak(e, () => 1840, '2026-11-15', false), 2)
  assert.equal(c.streak([...e, { day: '2026-11-15', kcal: 900 }], () => 1840, '2026-11-15', true), 3)
  assert.equal(c.streak(e, () => 1840, '2026-11-17', false), 0) // a gap breaks it
})

test('goal-date recommendations', () => {
  const r = c.recommendDates(84, 78, new Date(2026, 10, 15))
  assert.deepEqual(r.map((x) => x.weeks), [24, 12, 8])
  assert.equal(r[1].date, '2027-02-07')
})

test('plan respects its start and end dates, and reaching the target means maintain', () => {
  const base = { sex: 'm', weight: 84, height: 173, age: 32, activity: 'sedentary', goal: 'lose025', targetWeight: 78 }
  const maint = Math.round((1766 * 1.2) / 10) * 10
  assert.equal(c.dailyBudget({ ...base, startDate: '2099-01-01', endDate: '2099-06-01' }), Math.round((1766 * 1.2 - 275) / 10) * 10) // not started → simple goal
  assert.equal(c.dailyBudget({ ...base, startDate: '2020-01-01', endDate: '2020-06-01' }), Math.round((1766 * 1.2 - 275) / 10) * 10) // ended → simple goal
  assert.equal(c.dailyBudget({ ...base, targetWeight: 84, endDate: '2099-06-01' }), maint) // reached → maintain
})

test('maintenance band', () => {
  const p = { goal: 'maintain', maintainWeight: 70 }
  assert.equal(c.maintainStatus({ ...p, weight: 71.2 }).status, 'in')
  assert.equal(c.maintainStatus({ ...p, weight: 72 }).status, 'above')
  assert.equal(c.maintainStatus({ ...p, weight: 68 }).status, 'below')
  assert.equal(c.maintainStatus({ goal: 'lose05', maintainWeight: 70, weight: 72 }), null)
})

test('weekly loss rate and pace', () => {
  const p = c.plan({ targetWeight: 78, endDate: '2027-03-15' }, 84, '2026-11-15') // 385/day
  assert.equal(p.rate, 0.35) // 385 × 7 ÷ 7700
  assert.equal(p.pace, 'steady')
  const fast = c.plan({ targetWeight: 70, endDate: '2026-12-15' }, 84, '2026-11-15')
  assert.equal(fast.pace, 'extreme')
  assert.equal(fast.rate, 0.91) // capped at 1000/day
  assert.equal(c.paceFor(0.8, 90), 'fast')
  assert.equal(c.paceFor(0.8, 60), 'extreme') // 1.3% of body weight
  assert.equal(c.targetCheck(50, 173).tooLow, true)
  assert.equal(c.targetCheck(50, 173).lowest, 55.4)
})

test('strength sessions count rests (Compendium whole-session values)', async () => {
  const t = await import('../src/training.js')
  const g = t.exerciseById.goblet // intermediate: 3 × 8–12, 90 s rest → 3 × (24 + 90) s = 5.7 min
  assert.equal(Math.round(t.exerciseMinutes(g, 'intermediate') * 10) / 10, 5.7)
  const w = t.toWorkout(g, 'intermediate', 12)
  assert.equal(w.type, 'strength')
  assert.equal(w.min, 5.7) // not rounded to whole minutes
  assert.equal(c.workoutKcal(w, 84), 20) // (3.5−1) × 84 × 5.7/60
  const plan = t.PLANS.find((p) => p.id === 'dumbbell')
  const s = t.toSession(plan, plan.sessions[0], 'intermediate')
  assert.ok(s.min >= 25 && s.min <= 45, `session ${s.min} min`)
})

test('habits week dots and layout upgrade', async () => {
  const h = await import('../src/habits.js')
  const l = await import('../src/layout.js')
  const days = { '2026-11-15': { habits: { walk: true } }, '2026-11-13': { habits: { walk: true } } }
  assert.deepEqual(h.habitDays(days, 'walk', '2026-11-15'), [false, false, false, false, true, false, true])
  assert.deepEqual(h.habitDays(days, 'walk', '2026-12-01', 3), [false, false, false]) // crosses month
  assert.deepEqual(l.fullLayout(['meals', 'words', 'deposits', 'eat']), ['meals', 'partner', 'habits', 'weigh', 'words', 'deposits', 'eat', 'journal'])
  assert.deepEqual(l.fullLayout(undefined).slice(0, 4), ['words', 'partner', 'habits', 'weigh'])
  assert.equal(h.suggestHabits('maintain').length, 3)
})

test('weight trend is a 7-day average', () => {
  const D = 86400000, t0 = new Date(2026, 10, 1).getTime()
  const pts = [84, 85, 83, 84, 83.5].map((w, i) => ({ k: `2026-11-0${i + 1}`, t: t0 + i * D, w }))
  const tr = c.weightTrend(pts)
  assert.equal(tr[0].trend, 84)
  assert.equal(tr[4].trend, 83.9) // (84+85+83+84+83.5)/5
  const far = c.weightTrend([{ t: t0, w: 90 }, { t: t0 + 10 * D, w: 80 }])
  assert.equal(far[1].trend, 80) // older than 7 days is left out
})

test('weekly summary covers the 7 days before today', () => {
  const entries = [{ day: '2026-11-14', kcal: 1500 }, { day: '2026-11-13', kcal: 2000 }, { day: '2026-11-15', kcal: 999 }, { day: '2026-11-07', kcal: 999 }]
  const profile = { habits: ['walk'], days: { '2026-11-14': { habits: { walk: true }, workouts: [{}, {}], sleep: { bed: '23:00', wake: '06:00' } }, '2026-11-09': { weight: 84 }, '2026-11-14x': {} } }
  const w = c.weekSummary({ entries, profile, budgetFor: () => 1800, todayKey: '2026-11-15' })
  assert.equal(w.from, '2026-11-08'); assert.equal(w.to, '2026-11-14')
  assert.equal(w.logged, 2); assert.equal(w.within, 1); assert.equal(w.saved, 100)
  assert.equal(w.workouts, 2); assert.equal(w.sleepAvg, 7); assert.equal(w.habitDone, 1); assert.equal(w.habitPossible, 7)
})

test('weigh-in report judges the trend, not the day', () => {
  const mk = (ws, extra = {}) => ({ sex: 'm', height: 173, age: 32, goal: 'lose05', targetWeight: 78, ...extra, days: Object.fromEntries(ws.map((w, i) => [`2026-11-${String(i + 1).padStart(2, '0')}`, { weight: w }])) })
  assert.equal(c.weighInReport(mk([84]), '2026-11-02'), null) // not weighed today
  assert.match(c.weighInReport(mk([84]), '2026-11-01').headline, /starting line/)
  const down = c.weighInReport(mk([85, 84.8, 84.9, 84.5, 84.4, 84.2, 84.0, 83.9, 83.6, 84.0]), '2026-11-10')
  assert.equal(down.sincePrev, 0.4)
  assert.ok(down.perWeek < -0.2); assert.match(down.headline, /Up a little today/); assert.equal(down.tone, 'good')
  assert.equal(down.toGo, 6); assert.ok(down.eta > '2026-11-10')
  const flat = c.weighInReport(mk(Array(16).fill(84)), '2026-11-16')
  assert.match(flat.headline, /levelled off/)
  assert.match(c.weighInReport(mk([79, 78]), '2026-11-02').headline, /reached 78/)
  const keep = c.weighInReport(mk([70, 70.4], { goal: 'maintain', maintainWeight: 70, targetWeight: null }), '2026-11-02')
  assert.match(keep.headline, /Holding steady/); assert.equal(keep.target, null)
})

test('partner summary shares weight progress only when switched on', () => {
  const days = { '2026-11-01': { weight: 84 }, '2026-11-10': { weight: 82 } }
  const base = { entries: [], budgetFor: () => 1800, todayKey: '2026-11-15' }
  const off = c.partnerProgress({ ...base, profile: { days, targetWeight: 78 } })
  assert.equal(off.kgChange, undefined)
  const on = c.partnerProgress({ ...base, profile: { days, targetWeight: 78, shareWeight: true } })
  assert.equal(on.kgChange, -2); assert.equal(on.goalPct, 33)
})

test('milestones, week ticks and one thing today', async () => {
  const m = await import('../src/milestones.js'); const h = await import('../src/habits.js')
  const days = { '2026-11-09': { weight: 84, habits: { walk: true } }, '2026-11-10': { weight: 81, workouts: [{}], steps: 10400 }, '2026-11-11': { habits: { walk: true } } }
  const got = m.reached({ entries: [{ day: '2026-11-09' }, { day: '2026-11-10' }, { day: '2026-11-11' }], profile: { days, targetWeight: 80, habits: ['walk'] }, streakDays: 3 })
  for (const id of ['first-log', 'log-3', 'streak-3', 'weigh-1', 'kg-1', 'move-1', 'steps-10k']) assert.ok(got.includes(id), id)
  assert.ok(!got.includes('log-7') && !got.includes('goal') && !got.includes('habit-7'))
  assert.equal(m.reached({ entries: [], profile: {}, streakDays: 0 }).length, 0)
  assert.equal(h.weekTicks({ days, habits: ['walk'] }, '2026-11-11'), 2) // Mon 9th to Wed 11th
  assert.equal(h.weekTicks({ days, habits: ['walk'] }, '2026-11-16'), 0) // new week on Monday
  assert.match(h.oneThing({ profile: {}, todayKey: '2026-11-11' }).text, /Pick one tiny habit/)
  assert.match(h.oneThing({ profile: { habits: ['walk'], days }, todayKey: '2026-11-11', yesterday: { net: -200 } }).text, /Log each meal/)
  assert.match(h.oneThing({ profile: { habits: ['walk'], days: {} }, todayKey: '2026-11-11' }).text, /scale/)
  assert.equal(h.oneThing({ profile: { habits: ['walk', 'water'], days }, todayKey: '2026-11-11', yesterday: { net: 50 } }).text, 'Water with every meal')
})

test('routine items: honest calories from time and effort', async () => {
  const t = await import('../src/training.js')
  // bicep curl, 3 × 10 @ 5 kg, 60 s rests: 90 s work + 180 s rest = 4.5 min at 3.5 MET
  const curl = t.routineFromExercise(t.exerciseById.curl, 'intermediate', 5)
  assert.equal(curl.sets, 3); assert.equal(curl.reps, 10); assert.equal(curl.kg, 5); assert.equal(curl.rest, 60)
  const w = t.routineWorkout(curl)
  assert.equal(w.min, 4.5); assert.equal(w.note, '3 × 10 @ 5 kg each'); assert.equal(w.rid, curl.id)
  assert.equal(c.workoutKcal(w, 84), 16) // (3.5−1) × 84 × 4.5 ÷ 60
  // more sets → more calories; heavier weight alone → same
  assert.ok(c.workoutKcal(t.routineWorkout({ ...curl, sets: 5 }), 84) > 16)
  assert.equal(c.workoutKcal(t.routineWorkout({ ...curl, kg: 12 }), 84), 16)
  // very hard custom exercise: work at 8 MET, rests at 3 MET (recovering)
  const hard = t.routineWorkout({ id: 'x', name: 'Sprints', kind: 'time', sets: 4, sec: 30, rest: 60, met: 8 })
  assert.equal(hard.min, 6); assert.equal(hard.met, 4.67) // (8×120 + 3×240) ÷ 360
  assert.equal(c.workoutKcal(hard, 84), 31)
  assert.equal(c.earned({ workouts: [w, hard] }, 84).work, 47)
  // the same sets never count for less at a harder effort, whatever the rests
  for (const rest of [30, 60, 120, 240]) {
    const k = (met) => c.workoutKcal(t.routineWorkout({ ...curl, rest, met }), 84)
    assert.ok(k(2.8) < k(3.8) && k(3.8) <= k(6) && k(6) <= k(8), `rest ${rest}: ${[2.8, 3.8, 6, 8].map(k)}`)
  }
  assert.ok(c.workoutKcal(t.routineWorkout({ ...curl, met: 6 }), 84) > c.workoutKcal(t.routineWorkout({ ...curl, met: 3.8 }), 84)) // with normal rests, Hard counts for more
  // the quick Dumbbells form matches the same sets done from the library (whole time at 3.5, 60 s rests)
  assert.equal(c.workoutKcal({ type: 'dumbbells', sets: 3, reps: 10, kg: 5, rest: 60 }, 84), 16)
  assert.equal(c.workoutKcal({ type: 'dumbbells', sets: 3, reps: 10, kg: 20, rest: 60 }, 84), 16)
  assert.equal(c.workoutKcal({ type: 'dumbbells', sets: 3, reps: 10, kg: 10 }, 84), 11) // logged before: unchanged
})



test('the day changes at midnight, like the clock', () => {
  const at = (d, h, m) => new Date(2026, 10, d, h, m)
  assert.equal(c.logicalDayKey({ wakeTime: '06:30' }, at(15, 23, 59)), '2026-11-15')
  assert.equal(c.logicalDayKey({ wakeTime: '06:30' }, at(16, 0, 1)), '2026-11-16')
  assert.equal(c.logicalDayKey({}, at(16, 0, 40)), '2026-11-16')
})

test('close-my-day windows end at midnight', () => {
  const at = (h, m) => new Date(2026, 10, 15, h, m)
  const p = { bedTime: '22:30' }
  assert.equal(c.isWindDown(p, at(21, 29)), false); assert.equal(c.isWindDown(p, at(21, 30)), true); assert.equal(c.isWindDown(p, at(23, 59)), true)
  assert.equal(c.isBedtime(p, at(22, 14)), false); assert.equal(c.isBedtime(p, at(22, 15)), true)
  assert.equal(c.isBedtime(p, at(0, 30)), false); assert.equal(c.isWindDown(p, at(8, 0)), false) // a new day: nothing to close yet
  assert.equal(c.isWindDown({}, at(21, 45)), true); assert.equal(c.isBedtime({}, at(12, 0)), false) // defaults
  const owl = { bedTime: '01:00' } // bedtime after midnight: prompt late in the evening
  assert.equal(c.isWindDown(owl, at(22, 59)), false); assert.equal(c.isWindDown(owl, at(23, 0)), true)
  assert.equal(c.isBedtime(owl, at(23, 45)), true); assert.equal(c.isBedtime(owl, at(0, 30)), false)
})

test('food search understands brands, sizes and milk wording', async () => {
  const f = await import('../src/foods.js')
  const top = (q) => f.matchFoods(q)[0]?.f.name
  assert.match(top('starbucks double shot coffee dark roast with skimmed milk grande'), /Latte \(hot, double shot\), skimmed/)
  assert.equal(f.matchFoods('starbucks double shot coffee dark roast with skimmed milk grande').slice(0, 3).every((m) => /\(hot, double shot\), skimmed/.test(m.f.name)), true)
  assert.match(top('starbucks iced double shot skimmed grande'), /Doubleshot on Ice.*skimmed/)
  assert.match(top('starbucks hot cappuccino skim'), /Cappuccino \(hot, double shot\), skimmed/)
  assert.match(top('starbucks latte nonfat'), /Latte \(hot, double shot\), skimmed/)
  assert.match(top('sbux frap'), /Frappuccino/)
  assert.equal(f.matchFoods('double shot').every((m) => /double ?shot/i.test(m.f.name)), true) // every result visibly says double shot
  assert.match(top('double shot'), /^Starbucks Double ?shot/i)
  assert.equal(f.matchFoods('double shot').some((m) => /Latte \(hot, double shot\), skimmed/.test(m.f.name)), true)
  assert.equal(f.matchFoods('double shot').some((m) => /Doubleshot on Ice/.test(m.f.name)), true)
  assert.equal(top('okoy'), 'Okoy (shrimp fritter)')
  assert.equal(top('tortang talog'), 'Tortang talong')
  assert.equal(f.matchFoods('costa flat white medium oat').some((m) => m.strong), false) // no full match → looks online too
  assert.equal(f.matchFoods('spanish latte')[0].strong, true)
})

test("Max's dishes come up however it's typed", async () => {
  const { searchFoods } = await import('../src/foods.js')
  for (const q of ['max', 'maxs', "max's", 'Max’s', 'max kare kare', 'maxs chicken']) {
    const r = searchFoods(q)
    assert.ok(r.length && r[0].name.startsWith('Max’s'), q)
  }
  assert.ok(searchFoods('max').length >= 8)
  assert.ok(searchFoods('kare kare').some((f) => f.name.startsWith('Max’s')))
})

test('deficit counts maintenance plus deposits, minus food', async () => {
  const { deficitDays, breakdown } = await import('../src/calc.js')
  const profile = { sex: 'm', weight: 80, height: 175, birthDate: '1994-05-01', goal: 'lose05', days: { '2026-11-17': { steps: 3000 } } }
  const tdee = breakdown(profile).tdee
  const r = deficitDays({ entries: [{ day: '2026-11-17', kcal: 1500 }, { day: '2026-11-17', kcal: 300 }], profile, keys: ['2026-11-16', '2026-11-17'], todayKey: '2026-11-18' })
  assert.equal(r[0].deficit, null) // nothing logged: unknown, not zero
  assert.equal(r[1].deficit, tdee - 1800)
})

test('older logged exercises can be read back from their note', async () => {
  const s = (await import('node:fs')).readFileSync(new URL('../src/screens/EditWorkout.jsx', import.meta.url), 'utf8')
  const re = new RegExp(s.match(/w\.note\.match\(\/(.+)\/\)/)[1])
  assert.deepEqual('2 × 15 @ 5 kg'.match(re).slice(1, 6), ['2', '15', undefined, undefined, '5'])
  assert.deepEqual('3 × 30 s'.match(re).slice(1, 4), ['3', '30', ' s'])
  assert.equal('4 × 3 @ 5 kg'.match(re)[2], '3')
})

test('expected vs actual weight, and a suggested correction', async () => {
  const { weightCheck, breakdown, dayKey } = await import('../src/calc.js')
  const today = '2026-11-29'
  const day = (n) => dayKey(new Date(new Date(today + 'T12:00').getTime() - n * 864e5))
  const base = { sex: 'm', weight: 83, height: 173, birthDate: '1994-03-08', goal: 'lose05' }
  const tdee = breakdown(base).tdee
  const days = {}
  const entries = []
  for (let n = 28; n >= 0; n--) {
    days[day(n)] = {}
    if (n > 0) entries.push({ day: day(n), kcal: tdee - 500 }) // 500 a day deficit → 28 × 500 / 7700 ≈ 1.8 kg
  }
  // too few weigh-ins
  assert.equal(weightCheck({ profile: { ...base, days }, entries, todayKey: today }).ready, false)
  // scale agrees: 1.8 kg down
  // (a first weigh-in 40 days back: the check skips the week after the very first one)
  const w = (map) => { const d = structuredClone(days); for (const [n, v] of Object.entries({ 40: 86, ...map })) d[day(+n)] = { ...d[day(+n)], weight: v }; return d }
  let r = weightCheck({ profile: { ...base, days: w({ 28: 85, 0: 83.2 }) }, entries, todayKey: today })
  assert.equal(r.status, 'on-track'); assert.equal(r.suggest, 0)
  // scale shows only 0.6 kg: real maintenance is lower, so a negative correction is suggested
  r = weightCheck({ profile: { ...base, days: w({ 28: 85, 0: 84.4 }) }, entries, todayKey: today })
  assert.equal(r.status, 'slower'); assert.ok(r.suggest < 0 && r.suggest >= -400)
  // scale shows 3.6 kg: a raise is suggested, but never more than 250
  r = weightCheck({ profile: { ...base, days: w({ 28: 85, 0: 81.4 }) }, entries, todayKey: today })
  assert.equal(r.status, 'faster'); assert.equal(r.suggest, 250)
  // and the correction feeds into maintenance
  assert.equal(breakdown({ ...base, tdeeAdjust: -200 }).tdee, tdee - 200)
})

test('weekly weigh-in: due on the day, stays due if missed', async () => {
  const { weighDue } = await import('../src/calc.js')
  const p = { weighFreq: 'weekly', weighDay: 5, days: {} } // Friday
  assert.equal(weighDue(p, '2026-11-20').due, true) // Friday
  assert.equal(weighDue({ ...p, days: { '2026-11-20': { weight: 80 } } }, '2026-11-20').due, false)
  assert.equal(weighDue(p, '2026-11-22').late, true) // missed Friday, Sunday still due
  assert.equal(weighDue({ ...p, days: { '2026-11-20': { weight: 80 } } }, '2026-11-22').due, false)
  assert.equal(weighDue({ ...p, days: { '2026-11-20': { weight: 80 } } }, '2026-11-22').next, '2026-11-27')
  assert.equal(weighDue({ days: {} }, '2026-11-22').due, true) // daily
})

test('sleep insights: bedtime spread across midnight, debt, short-night eating', async () => {
  const { sleepInsights } = await import('../src/calc.js')
  const days = {
    '2026-11-16': { sleep: { bed: '23:30', wake: '06:30' } }, // 7 h
    '2026-11-17': { sleep: { bed: '00:30', wake: '05:30' } }, // 5 h
    '2026-11-18': { sleep: { bed: '01:30', wake: '06:30' } }, // 5 h
    '2026-11-19': { sleep: { bed: '23:00', wake: '07:00' } }, // 8 h
  }
  const entries = [['2026-11-16', 1600], ['2026-11-17', 2000], ['2026-11-18', 2100], ['2026-11-19', 1500]].map(([day, kcal]) => ({ day, kcal }))
  const r = sleepInsights({ profile: { days }, entries, keys: Object.keys(days) })
  assert.equal(r.spread, 150) // 23:00 to 01:30
  assert.equal(r.debt, 4)
  assert.equal(r.effect, 500) // 2,050 after short nights vs 1,550 after rested ones
})

// ───── sleep coach ─────
import { sleepCoach } from '../src/calc.js'
const nightsOf = (rows) => ({ days: Object.fromEntries(rows.map(([k, bed, wake]) => [k, { sleep: { bed, wake } }])) })

test('sleepCoach works tonight’s plan back from the usual wake-up', () => {
  // Mon–Fri mornings, bed around 00:30, up at 06:30: 6 hours a night
  const profile = nightsOf([['2026-11-16', '00:30', '06:30'], ['2026-11-17', '00:20', '06:30'], ['2026-11-18', '00:40', '06:30'], ['2026-11-19', '00:30', '06:30'], ['2026-11-20', '00:30', '06:30']])
  const c = sleepCoach({ profile, entries: [], keys: Object.keys(profile.days) })
  assert.equal(c.usualWake, '06:30')
  assert.equal(c.usualBed, '00:30')
  assert.equal(c.plan.lightsOut, '23:00') // 06:30 minus 7 h and 30 min to drop off
  assert.equal(c.plan.windDown, '22:15')
  assert.equal(c.plan.dinner, '20:30')
  assert.equal(c.plan.caffeine, '15:00')
  assert.equal(c.tips[0].id, 'earlier')
})

test('sleepCoach leaves a good sleeper alone and keeps their own bedtime', () => {
  const profile = nightsOf([['2026-11-16', '22:15', '06:30'], ['2026-11-17', '22:30', '06:30'], ['2026-11-18', '22:20', '06:30'], ['2026-11-19', '22:25', '06:30']])
  const c = sleepCoach({ profile, entries: [], keys: Object.keys(profile.days) })
  assert.equal(c.tips[0].id, 'good')
  assert.equal(c.plan.lightsOut, '22:25') // their own usual bedtime (the middle of the four), already early enough: not pushed later
  assert.equal(c.shift, 0)
})

test('sleepCoach notices uneven bedtimes, weekend lie-ins and late meals', () => {
  const profile = nightsOf([['2026-11-18', '22:30', '06:30'], ['2026-11-19', '01:00', '06:30'], ['2026-11-20', '23:00', '06:30'], ['2026-11-21', '01:30', '09:30'], ['2026-11-22', '00:30', '09:00']])
  const at = (day, time) => new Date(`${day}T${time}`).getTime()
  // a meal within two hours of bed on three of the nights (logged the evening before, or just after midnight)
  const entries = [{ ts: at('2026-11-17', '21:30'), kcal: 600 }, { ts: at('2026-11-19', '00:10'), kcal: 400 }, { ts: at('2026-11-19', '19:00'), kcal: 700 }, { ts: at('2026-11-21', '00:20'), kcal: 500 }]
  const c = sleepCoach({ profile, entries, keys: Object.keys(profile.days) })
  const ids = c.tips.map((t) => t.id)
  assert.ok(ids.includes('steady'))
  assert.ok(ids.includes('weekend'))
  assert.ok(ids.includes('late-food'))
  assert.equal(c.checked, 4)
  assert.equal(c.late, 3)
})

test('sleepCoach needs at least three nights', () => {
  const profile = nightsOf([['2026-11-19', '23:00', '06:30'], ['2026-11-20', '23:00', '06:30']])
  assert.equal(sleepCoach({ profile, entries: [], keys: Object.keys(profile.days) }), null)
})

import { replayDays } from '../src/calc.js'
test('replayDays marks each day and totals without calories', () => {
  const keys = ['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-04']
  const profile = { days: { '2026-11-01': { weight: 85, steps: 5000, workouts: [{}, {}] }, '2026-11-03': { steps: '3000' }, '2026-11-04': { weight: 84.2 } } }
  const entries = [{ day: '2026-11-01', kcal: 1500 }, { day: '2026-11-01', kcal: 300 }, { day: '2026-11-02', kcal: 2500 }]
  const r = replayDays({ entries, profile, budgetFor: () => 2000, keys })
  assert.deepEqual(r.days.map((d) => d.state), ['on', 'over', 'none', 'none'])
  assert.equal(r.logged, 2); assert.equal(r.workouts, 2); assert.equal(r.steps, 8000); assert.equal(r.weightChange, -0.8)
  assert.ok(!JSON.stringify(r).includes('kcal'))
  assert.equal(replayDays({ entries: [], profile: {}, budgetFor: () => null, keys }).weightChange, null)
})

import { macrosOf as mOf, sumMacros } from '../src/calc.js'
test('macros scale with the portion and total up per day', () => {
  assert.deepEqual(mOf({ p: 24, c: 30, f: 11.5 }, 0.5), { p: 12, c: 15, f: 5.8 })
  assert.deepEqual(mOf({ p: 24, c: '', f: 3 }), {})
  assert.deepEqual(sumMacros([{ kcal: 300, p: 20, c: 30, f: 10 }, { kcal: 100 }, { kcal: 50, p: 1.4, c: 2, f: 0 }]), { p: 21, c: 32, f: 10, n: 2, of: 3 })
})

import { weekBalance } from '../src/calc.js'
test('weekBalance adds up the last 7 logged days and skips days with no budget', () => {
  const entries = [{ day: '2026-11-29', kcal: 2300 }, { day: '2026-11-28', kcal: 1500 }, { day: '2026-11-25', kcal: 1800 }, { day: '2026-11-24', kcal: 9000 }, { day: '2026-11-20', kcal: 5000 }]
  const budgetFor = (k) => (k === '2026-11-24' ? null : 2000) // the 24th was a celebration day
  assert.deepEqual(weekBalance(entries, budgetFor, '2026-11-29'), { net: 400, days: 3 })
  assert.deepEqual(weekBalance([], budgetFor, '2026-11-29'), { net: 0, days: 0 })
})

import { burnShare } from '../src/calc.js'
test('burned calories can be added in full, by half, or only tracked', () => {
  assert.equal(burnShare({}), 1); assert.equal(burnShare(null), 1)
  assert.equal(burnShare({ burnMode: 'half' }), 0.5); assert.equal(burnShare({ burnMode: 'none' }), 0)
})

import { suggestMacros, macroGoal } from '../src/calc.js'
test('macro targets: a sensible suggestion, and only real numbers are kept', () => {
  assert.deepEqual(suggestMacros(80, 1800), { p: 130, c: 210, f: 50 })
  assert.deepEqual(suggestMacros(150, 1500), { p: 150, c: 135, f: 40 }) // protein capped at 40% of the budget
  assert.equal(suggestMacros(0, 1800), null)
  assert.deepEqual(macroGoal({ macroGoal: { p: '120', c: '', f: 0 } }), { p: 120 })
  assert.equal(macroGoal({}), null)
})

test('weights: a pair of dumbbells is the weight of one, single weights are just that', async () => {
  const t = await import('../src/training.js')
  const curl = t.routineFromExercise(t.exerciseById.curl, 'intermediate', 6)
  const goblet = t.routineFromExercise(t.exerciseById.goblet, 'intermediate', 12)
  const pulldown = t.routineFromExercise(t.exerciseById.pulldown, 'intermediate', 30)
  assert.match(t.doseOf(curl), /6 kg each$/)
  assert.match(t.doseOf(goblet), /12 kg$/)
  assert.match(t.doseOf(pulldown), /30 kg$/)
  assert.equal(t.kgLabel(curl), 'Weight of each dumbbell'); assert.equal(t.kgLabel(goblet), 'Dumbbell weight'); assert.equal(t.kgLabel(pulldown), 'Weight on the machine')
  // every weight says how it's meant
  assert.match(t.kgHint(curl), /6 kg each is 12 kg in total/)
  const trap = t.routineFromExercise(t.exerciseById.trapdl, 'intermediate', 62.5)
  assert.equal(t.kgLabel(trap), 'Total on the bar'); assert.match(t.doseOf(trap), /62\.5 kg total$/); assert.match(t.kgHint(trap), /bar and its plates/)
  assert.equal(t.weightKind({ ex: 'farmer' }), 'pair'); assert.equal(t.weightKind({ name: 'mine', kg: 5 }), 'single')
  assert.match(t.toWorkout(t.exerciseById.trapdl, 'intermediate', 60).note, /@ 60 kg total$/)
  assert.match(t.toWorkout(t.exerciseById.curl, 'intermediate', 7.5).note, /@ 7\.5 kg each$/)
  const mine = t.routineFromCustom({ id: 'c1', name: 'Pull ins', kind: 'reps', weighted: true, kg: 5, pair: true })
  const old = t.routineFromCustom({ id: 'c2', name: 'Old one', kind: 'reps', weighted: true, kg: 5 })
  assert.match(t.doseOf(mine), /5 kg each$/)
  assert.match(t.doseOf(old), /· 5 kg$/) // made before the choice existed: no guess
  assert.match(t.routineWorkout(mine).note, /@ 5 kg each$/)
})

test('weight check: daily weigh-ins losing exactly what the deficit predicts read as on track', async () => {
  const { weightCheck, breakdown, dayKey } = await import('../src/calc.js')
  const base = { sex: 'm', weight: 84, height: 173, age: 32, goal: 'lose05' }
  const today = '2026-11-29'
  const key = (ago) => { const d = new Date(today + 'T12:00'); d.setDate(d.getDate() - ago); return dayKey(d) }
  const tdee = breakdown(base).tdee
  // eats 550 under maintenance every day for 28 days, and weighs in daily, losing 550/7700 kg a day
  const entries = Array.from({ length: 29 }, (_, i) => ({ day: key(i), kcal: tdee - 550 }))
  const days = Object.fromEntries(Array.from({ length: 29 }, (_, i) => [key(i), { weight: Math.round((84 + (i * 550) / 7700) * 100) / 100 }]))
  const r = weightCheck({ profile: { ...base, days }, entries, todayKey: today })
  assert.equal(r.ready, true)
  assert.equal(r.status, 'on-track')
  assert.ok(Math.abs(r.gap) < 0.1, `gap ${r.gap}`)
  assert.equal(r.suggest, 0) // no budget correction when the scale matches the maths
})

test('goal progress is the same everywhere, and follows a start weight you set', () => {
  const p = { sex: 'm', height: 173, age: 32, goal: 'lose05', targetWeight: 80, weight: 86, days: { '2026-11-01': { weight: 88 }, '2026-11-10': { weight: 86 } } }
  assert.equal(c.goalProgress(p, 86), 0.25) // 88 → 86 of 88 → 80
  assert.equal(c.weighInReport(p, '2026-11-10').done, 0.25)
  const q = { ...p, startWeight: 90, startWeightDate: '2026-10-01' }
  assert.equal(c.goalProgress(q, 86), 0.4) // 90 → 86 of 90 → 80
  assert.equal(c.weighInReport(q, '2026-11-10').done, 0.4)
  assert.equal(c.weighInReport(q, '2026-11-10').total, -4)
  assert.equal(c.partnerProgress({ entries: [], profile: { ...q, shareWeight: true }, budgetFor: () => 1800, todayKey: '2026-11-11' }).goalPct, 40)
  assert.equal(c.goalProgress({ ...p, goal: 'maintain' }, 86), null)
})

test('macros that add up to more calories than the food are rejected', () => {
  assert.equal(c.macrosFit({ kcal: 200, p: 10, c: 20, f: 8 }), true) // 192 kcal
  assert.equal(c.macrosFit({ kcal: 150, p: 1.6, c: 13, f: 0 }), true) // beer: the rest is alcohol
  assert.equal(c.macrosFit({ kcal: 100, p: 30, c: 40, f: 20 }), false) // 460 kcal of macros in a 100 kcal food
  assert.equal(c.macrosFit({ kcal: 100 }), true) // no macros at all is fine
  assert.deepEqual(c.sumMacros([{ p: 10.4, c: 20.4, f: 5.4 }, { p: 10.4, c: 20.4, f: 5.4 }, { kcal: 50 }]), { p: 21, c: 41, f: 11, n: 2, of: 3 })
  assert.deepEqual(c.macrosOf({ p: 30, c: 60, f: 12 }, 0.5), { p: 15, c: 30, f: 6 })
})

test('losing fast is flagged past 1 kg a week, or past 1% a week after the first fortnight', () => {
  const mk = (ws, extra = {}) => ({ sex: 'f', height: 160, age: 32, goal: 'lose05', targetWeight: 50, ...extra, days: Object.fromEntries(ws.map((w, i) => [`2026-11-${String(i + 1).padStart(2, '0')}`, { weight: w }])) })
  // 60 kg, losing 0.8 kg a week (1.3%) for three weeks
  const fast = c.weighInReport(mk(Array.from({ length: 22 }, (_, i) => Math.round((60 - (i * 0.8) / 7) * 10) / 10)), '2026-11-22')
  assert.match(fast.headline, /quickly/)
  // 60 kg, losing 0.3 kg a week: healthy
  const ok = c.weighInReport(mk(Array.from({ length: 22 }, (_, i) => Math.round((60 - (i * 0.3) / 7) * 10) / 10)), '2026-11-22')
  assert.match(ok.headline, /working|going down/)
})

test('first-week water loss never reads as "you burn more": no raise suggested', async () => {
  const { weightCheck, breakdown, dayKey } = await import('../src/calc.js')
  const today = '2026-12-14'
  const key = (ago) => { const d = new Date(today + 'T12:00'); d.setDate(d.getDate() - ago); return dayKey(d) }
  for (const n of [21, 24, 28, 35]) for (const every of [1, 2, 7]) for (const water of [0.8, 1.5, 2]) {
    const base = { sex: 'f', weight: 80, height: 165, age: 32, goal: 'lose05' }
    const tdee = breakdown(base).tdee
    const entries = Array.from({ length: n + 1 }, (_, i) => ({ day: key(i), kcal: tdee - 500 }))
    const days = {}
    // true fat loss of 500 kcal a day, plus water that leaves over the first few days
    for (let d = 0; d <= n; d += every) days[key(n - d)] = { weight: Math.round((80 - (d * 500) / 7700 - water * (1 - Math.exp(-d / 2.5))) * 10) / 10 }
    const r = weightCheck({ profile: { ...base, days }, entries, todayKey: today })
    assert.ok(!r.ready || r.suggest <= 0, `n=${n} every=${every} water=${water}: suggest ${r.suggest}`)
    if (r.ready) assert.ok(Math.abs(r.gap) < 0.3, `gap ${r.gap}`)
  }
})

test('goal forecast: what the real budget gives, and when that reaches the target', () => {
  const today = '2026-12-21'
  // a smaller woman: maintenance about 1,640, so the 1,200 minimum allows about 440 a day
  const her = { sex: 'f', weight: 62, height: 158, age: 34, goal: 'lose05', targetWeight: 56, endDate: '2027-02-15', startDate: '2026-12-01' }
  const bd = c.breakdown(her)
  assert.equal(bd.auto, 1200) // at the safe minimum
  const f = c.goalForecast(her, today)
  assert.ok(f.limited && f.atFloor, 'the date needs more than the budget gives')
  assert.ok(f.gives < f.wanted && f.gives === bd.tdee - 1200)
  assert.ok(f.date > her.endDate, `arrives ${f.date}, later than the date asked for`)
  // the forecast slows as the body gets lighter: it takes longer than today's pace alone would say
  assert.ok(f.days > ((62 - 56) * 7700) / f.gives)
  // a plan the budget can meet isn't flagged, and lands close to its own date
  const him = { sex: 'm', weight: 97, height: 175, age: 32, goal: 'lose05', targetWeight: 90, endDate: '2027-04-30', startDate: '2026-12-01' }
  const g = c.goalForecast(him, today)
  assert.equal(g.limited, false)
  assert.ok(Math.abs((new Date(g.date) - new Date(him.endDate)) / 864e5) <= 14, g.date)
  // weekend mode at the minimum hands some of the week back, so it takes longer still
  const wk = c.goalForecast({ ...her, weekend: { on: true, size: 300 } }, today)
  assert.ok(wk.days > f.days && wk.gives < f.gives)
  assert.equal(c.goalForecast({ ...him, goal: 'maintain' }, today), null)
  assert.equal(c.fmtKg(97.15), '97.15'); assert.equal(c.fmtKg(97.1), '97.1'); assert.equal(c.fmtKg(97), '97.0'); assert.equal(c.r2(97.154), 97.15)
})

test('pace choices fit the person: scaled to body weight, never faster than the budget can give', () => {
  const from = new Date(2026, 11, 21)
  const her = { sex: 'f', weight: 62, height: 158, age: 34, goal: 'lose05' }
  const a = c.recommendDates(62, 56, from, her)
  const most = ((c.breakdown(her).tdee - 1200) * 7) / 7700
  assert.ok(a.every((o) => o.rate <= most + 1e-9), JSON.stringify(a.map((o) => [o.id, o.rate])))
  assert.equal(a.at(-1).id, 'most'); assert.equal(a.filter((o) => o.best).length, 1)
  // each choice, once picked, is a plan the budget can actually deliver
  for (const o of a) assert.equal(c.goalForecast({ ...her, targetWeight: 56, endDate: o.date, startDate: '2026-12-21' }, '2026-12-21').limited, false, o.id)
  const him = { sex: 'm', weight: 97, height: 175, age: 32, goal: 'lose05' }
  const b = c.recommendDates(97, 80, from, him)
  assert.deepEqual(b.map((o) => o.rate).slice(0, 2), [0.25, 0.5])
  assert.ok(b.at(-1).rate <= 1 && b.at(-1).rate >= 0.65)
  for (const o of b) assert.equal(c.goalForecast({ ...him, targetWeight: 80, endDate: o.date, startDate: '2026-12-21' }, '2026-12-21').limited, false, o.id)
})
