import { test } from 'node:test'
import assert from 'node:assert/strict'
import { usualFoods } from '../src/calc.js'

test('logged foods become one serving each, newest first, no repeats', () => {
  const out = usualFoods([{ name: 'Black coffee ×2', kcal: 10 }, { name: 'Black coffee', kcal: 5 }, { name: 'Rice ×½', kcal: 100 }, { name: 'Water', kcal: 0 }])
  assert.deepEqual(out, [{ name: 'Black coffee', kcal: 5 }, { name: 'Rice', kcal: 200 }, { name: 'Water', kcal: 0 }])
})

import { dailyBudget, vacationOn, streak } from '../src/calc.js'
const P = { sex: 'm', weight: 90, height: 175, birthDate: '1993-01-01', goal: 'lose05', onboarded: true }

test('weekend mode keeps the weekly total the same', () => {
  const base = dailyBudget(P)
  const p = { ...P, weekend: { on: true, size: 250, days: [6, 0] } }
  // 2026-11-16 is a Monday
  const week = ['16', '17', '18', '19', '20', '21', '22'].map((d) => dailyBudget(p, `2026-11-${d}`))
  assert.equal(week[5], base + 250)
  assert.ok(Math.abs(week.reduce((a, b) => a + b, 0) - base * 7) <= 30)
})

test('vacation: maintenance while on, normal when paused or over', () => {
  const p = { ...P, vacation: { start: '2026-11-20', end: '2026-11-22' } }
  assert.ok(vacationOn(p, '2026-11-21'))
  assert.ok(dailyBudget(p, '2026-11-21') > dailyBudget(P, '2026-11-21'))
  assert.equal(vacationOn(p, '2026-11-23'), false)
  assert.equal(vacationOn({ ...p, vacation: { ...p.vacation, paused: true } }, '2026-11-21'), false)
})

test('vacation days pause the streak instead of breaking it', () => {
  const entries = [{ day: '2026-11-18', kcal: 1000 }, { day: '2026-11-21', kcal: 1000 }]
  const n = streak(entries, () => 2000, '2026-11-21', true, (k) => k === '2026-11-19' || k === '2026-11-20')
  assert.equal(n, 2)
})

test('weekend mode at the safe minimum still adds to the weekend', () => {
  const p = { ...P, customBudget: 1500, weekend: { on: true, size: 400, days: [6, 0] } }
  assert.equal(dailyBudget(p, '2026-11-21'), 1900)
  assert.equal(dailyBudget(p, '2026-11-17'), 1500)
})

import { guessCat, catOf } from '../src/foodCats.js'
test('food types are guessed from the name, and your fix wins', () => {
  assert.equal(guessCat('Black coffee'), 'drink')
  assert.equal(guessCat('Chicken shawarma wrap'), 'meal')
  assert.equal(guessCat('Banana'), 'fruit')
  assert.equal(guessCat('KitKat 4 finger'), 'snack')
  assert.equal(guessCat('Plain rice'), 'side')
  assert.equal(catOf({ name: 'Black coffee' }, { 'black coffee': 'snack' }), 'snack')
  assert.equal(catOf({ name: 'Mystery', cat: 'drink' }), 'drink')
})

import { usualFor } from '../src/calc.js'
test('your usual: most logged for this meal, not already eaten today', () => {
  const e = [
    { name: 'Black coffee ×2', kcal: 10, meal: 'Breakfast', day: '2026-11-20' },
    { name: 'Black coffee', kcal: 5, meal: 'Breakfast', day: '2026-11-19' },
    { name: 'Oats', kcal: 330, meal: 'Breakfast', day: '2026-11-19' },
  ]
  assert.deepEqual(usualFor(e, 'Breakfast', '2026-11-22', []), { name: 'Black coffee', kcal: 5, cat: undefined, meal: 'Breakfast', times: 2 })
  assert.equal(usualFor(e, 'Breakfast', '2026-11-22', [{ name: 'Black coffee', meal: 'Breakfast' }]), null)
  assert.equal(usualFor(e, 'Lunch', '2026-11-22', []), null)
})

import { streakInfo } from '../src/calc.js'
test('streak is forgiving: one off day in 7 is let go, a second one in the same week resets', () => {
  const days = ['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-04', '2026-11-05', '2026-11-06', '2026-11-07', '2026-11-08', '2026-11-10', '2026-11-11']
  const entries = days.map((day) => ({ day, kcal: 1000 }))
  const r = streakInfo(entries, () => 2000, '2026-11-11', true)
  assert.equal(r.days, 10)
  assert.deepEqual(r.covered, ['2026-11-09'])
  const twice = streakInfo(entries.filter((e) => e.day !== '2026-11-11'), () => 2000, '2026-11-12', true)
  assert.equal(twice.days, 0) // 9 let go, 11 off again within 7 days resets
})

import { dueFor } from '../api/remind.js'
test('reminders: lunch only if nothing logged lately, close day only once at bedtime', () => {
  const at = (hhmm) => new Date(`2026-11-22T${hhmm}:00+04:00`)
  const r = { meal: true, close: true, tz: 'Asia/Dubai', name: 'FM', bed: '23:30', left: 500 }
  assert.equal(dueFor(r, at('12:40')).slot, 'lunch')
  assert.equal(dueFor({ ...r, lastFood: at('11:00').getTime() }, at('12:40')), null)
  assert.equal(dueFor({ ...r, sent: { lunch: '2026-11-22' } }, at('12:45')), null)
  assert.equal(dueFor(r, at('15:00')), null)
  assert.equal(dueFor({ ...r, loggedDay: '2026-11-22' }, at('23:35')).slot, 'close')
  assert.equal(dueFor({ ...r, loggedDay: '2026-11-22', closed: '2026-11-22' }, at('23:35')), null)
  assert.equal(dueFor({ ...r, meal: false }, at('12:40')), null)
})

import { catOf as catOfT } from '../src/foodCats.js'
test('teas are drinks, even when they were filed as a meal', () => {
  for (const n of ['Chamomile tea', 'Green tea', 'Tea with milk', 'Flat white', 'Karak chai']) assert.equal(guessCat(n), 'drink', n)
  assert.equal(catOfT({ name: 'Chamomile tea', cat: 'meal' }), 'drink')
  assert.equal(catOfT({ name: 'Chamomile tea', cat: 'meal' }, { 'chamomile tea': 'meal' }), 'meal') // your own choice still wins
  assert.equal(guessCat('Chicken steak'), 'meal')
  assert.equal(catOfT({ name: 'Protein shake', cat: 'snack' }), 'snack')
})

import { MOTIVATION, GOOD_DAY, RING_LINES, pickBy, dailyMotivation } from '../src/motivation.js'
test('motivation: a big pool with no duplicates, and no repeats until the list has gone round', () => {
  assert.ok(MOTIVATION.length >= 120)
  assert.equal(new Set(MOTIVATION.map((m) => m.text.toLowerCase())).size, MOTIVATION.length)
  for (const m of [...MOTIVATION, ...GOOD_DAY]) assert.ok(!/\bearn|burn it off|make up for|fail|cheat|guilt/i.test(m.text), m.text)
  const on = (i) => dailyMotivation(new Date(Date.UTC(2026, 11, 25 + i)).toISOString().slice(0, 10)).text
  const seen = Array.from({ length: MOTIVATION.length * 2 }, (_, i) => on(i))
  assert.equal(new Set(seen.slice(0, MOTIVATION.length)).size, MOTIVATION.length) // a full round, every line once
  assert.equal(new Set(seen.slice(40, 40 + MOTIVATION.length)).size, MOTIVATION.length) // and any stretch that long, too
  assert.equal(on(3), on(3)) // goes by the date alone: the same on every device
  assert.ok(typeof on(-5) === 'string')
  assert.notEqual(pickBy(RING_LINES.full, '2026-11-30'), pickBy(RING_LINES.full, '2026-12-01')) // changes across a month end too
})

test('the ring line reads the day: time, meals, what is left, steps', async () => {
  const { ringLine, afterLog } = await import('../src/motivation.js')
  const base = { name: 'Egg', budget: 1800 }
  const day = '2026-12-14'
  assert.match(ringLine({ ...base, spent: 400, hour: 9, meals: ['breakfast'] }, day), /1,400 left for lunch and dinner: about 630 and 770/)
  assert.match(ringLine({ ...base, spent: 0, hour: 13 }, day), /log|food today|had so far|empty here/i)
  assert.match(ringLine({ ...base, spent: 1650, hour: 19, meals: ['breakfast', 'lunch', 'dinner'] }, day), /150 kcal left|😅/)
  assert.match(ringLine({ ...base, spent: 2100, hour: 20 }, day), /./) // a bigger day still gets a light line
  // every line through a whole day stays kind, with no leftover placeholders
  for (let h = 5; h < 24; h++) for (const spent of [0, 300, 900, 1500, 1750, 2400]) {
    const t = ringLine({ ...base, spent, hour: h, meals: spent ? ['breakfast'] : [], steps: 6000, burned: 120, week: { days: 4, net: 500 } }, day)
    assert.ok(t.length > 8 && !/\{name\}|undefined|NaN/.test(t), t)
    assert.doesNotMatch(t, /fail|cheat|guilt|burn it off|make up for|too much|over budget/i, t)
  }
  assert.match(afterLog({ kind: 'spend', left: 1300, budget: 1800, kcal: 500, hour: 8 }), /590 for lunch and 720 for dinner/)
  assert.match(afterLog({ kind: 'steps', steps: 6500 }), /5\.0 km/)
  // a number that isn't one (a broken entry) must never stop a log: every hour still gives a line or nothing
  for (let hour = 0; hour < 24; hour++) for (const left of [NaN, -1, 0, 5]) assert.equal(typeof afterLog({ kind: 'spend', left, budget: 1800, kcal: 300, hour }), 'string')
  assert.equal(afterLog({ kind: 'spend', left: null, budget: null }), '')
})

test('quotes are spread out: no theme two days running, no author twice in a fortnight', async () => {
  const { spread, MOTIVATION: M } = await import('../src/motivation.js')
  assert.ok(M.filter((m) => m.by).length >= 70) // mostly real quotes
  assert.equal(new Set(M.map((m) => m.text)).size, M.length) // no duplicates
  for (let run = 0; run < 20; run++) {
    const order = M.map((_, i) => i).sort(() => Math.random() - 0.5)
    const out = spread(order, M)
    assert.deepEqual([...out].sort((a, b) => a - b), M.map((_, i) => i)) // every line used exactly once
    const first = out.slice(0, 90) // the first three months, before the leftovers at the tail
    for (let i = 1; i < first.length; i++) {
      assert.notEqual(M[first[i]].t, M[first[i - 1]].t, `same theme two days running at day ${i}`)
      if (M[first[i]].by) assert.ok(!first.slice(Math.max(0, i - 14), i).some((j) => M[j].by === M[first[i]].by), `${M[first[i]].by} twice in a fortnight`)
    }
  }
})

test('computer shortcuts stay quiet while typing, with a window open or with Ctrl held', async () => {
  const { shortcutFor } = await import('../src/keyboard.js')
  const k = (key, x = {}) => ({ key, target: { tagName: 'BODY' }, ...x })
  assert.equal(shortcutFor(k('n')), 'food'); assert.equal(shortcutFor(k('N')), 'food'); assert.equal(shortcutFor(k('2')), 'week')
  assert.equal(shortcutFor(k('n'), true), null)
  assert.equal(shortcutFor(k('n', { target: { tagName: 'TEXTAREA' } })), null)
  assert.equal(shortcutFor(k('n', { ctrlKey: true })), null)
  assert.equal(shortcutFor(k('q')), null)
})

test('daily verses: every one has a reflection and a context, and nothing repeats for over three months', async () => {
  const { BIBLE_REFS, GOOD_REFS, OVER_REFS, VERSES_FROM, pick } = await import('../src/quotes.js')
  const { REFLECTIONS } = await import('../src/reflections.js'); const { CONTEXT } = await import('../src/context.js')
  assert.ok(BIBLE_REFS.length >= 100)
  for (const r of BIBLE_REFS) assert.ok(REFLECTIONS[r] && CONTEXT[r], r)
  const all = [...BIBLE_REFS, ...GOOD_REFS, ...OVER_REFS]
  assert.equal(new Set(all).size, all.length)
  for (const r of all) assert.match(r, /^[\w\s:.,-]+$/)
  assert.equal(VERSES_FROM, '2026-12-25'); assert.equal(BIBLE_REFS[0], 'Luke 2:10-11') // Christmas morning
  assert.ok(pick(GOOD_REFS, '2026-12-25', -99999))
})

test('the line about you: weeks before the same sentence comes back', async () => {
  const { personalLine } = await import('../src/motivation.js')
  const day = (i) => new Date(Date.UTC(2026, 11, 25 + i)).toISOString().slice(0, 10)
  // a steady user whose numbers barely change: the hardest case for repeats
  const f = { name: 'Egg', streakDays: 16, daysIn: 38, daysLogged: 36, away: 0, yNet: 200, ySteps: 9000, yWorkouts: 1, weekLogged: 7, weekWithin: 7, weekWorkouts: 5, lostKg: 2, goalPct: 10, goalLeft: 17, weekday: 3 }
  const last = {}; let gap = 999
  for (let i = 0; i < 120; i++) { const t = personalLine(f, day(i))?.text; if (!t) continue; assert.doesNotMatch(t, /undefined|NaN|\{name\}/); if (last[t] != null) gap = Math.min(gap, i - last[t]); last[t] = i }
  assert.ok(gap >= 28, `same line after ${gap} days`)
})

test('flight recorder: only a stop while something was being done counts', async () => {
  const { readStop } = await import('../src/diag.js')
  const now = 1_000_000_000
  const run = (o) => readStop({ v: '1.0.0', vis: 'visible', beat: now - 60000, crumbs: [[now - 62000, 'food sheet'], [now - 60500, 'spend pressed (typed)']], ...o }, now)
  assert.equal(run().did.at(-1)[1], 'spend pressed (typed)') // died on screen, half a second after Spend
  assert.equal(run().did.at(-1)[0], -0.5)
  assert.equal(run({ vis: 'hidden' }), null) // put away normally
  assert.equal(run({ beat: now - 1000 }), null) // a quick reload, not a freeze
  assert.equal(run({ crumbs: [[now - 400000, 'food sheet']] }), null) // sat idle, then the phone closed it
  assert.equal(readStop(null, now), null)
})
