import { createPortal } from 'react-dom'
import { Children, cloneElement, isValidElement, useEffect, useState } from 'react'
import { askFood, cleanExercises } from '../ai'
import { exSeen, keepEx } from '../exLookups'
import { WORKOUTS, describeWorkout, earned, fmt, workoutKcal, workoutMinutes } from '../calc'
import { IconClose } from '../icons'
import { useEscape, useSheetDrag } from '../motion'
import { doseOf, exerciseIndex, kgHint, kgLabel, routineWorkout, searchExercises } from '../training'
import { useMemo } from 'react'
import { Stepper } from './Routine'
import { Hl } from './AddSheet'
import Move, { WatchHow, hasMove } from '../Moves'

// Pick an exercise, enter amounts, see the calories it earns, deposit.
// `mine` = your routine and your own exercises, shown first since they're what you usually do.
export default function WorkoutSheet({ profile, mine = [], theirs = [], logged = [], start = null, onClose, onSave, onKeep, steps, stepsAt, onSteps }) {
  const [type, setType] = useState(null)
  const [own, setOwn] = useState(start) // one of `mine`, being adjusted
  const [it, setIt] = useState(start?.item ?? null)
  const pickOwn = (m) => { setOwn(m); setIt(m.item); setKeep(m.kind === 'lib') }
  // search: yours, the exercise library and activities, like the food search
  const [q, setQ] = useState('')
  const [keep, setKeep] = useState(false) // save a library exercise to My routine
  const index = useMemo(() => exerciseIndex(profile, mine, WORKOUTS, theirs), [profile, mine, theirs])
  const found = q.trim() ? searchExercises(q, index) : []
  // not in the app's list? look it up online, like the food search
  const [ai, setAi] = useState({ busy: false, results: null, q: '' })
  const [aiAct, setAiAct] = useState(null) // an online activity being logged by minutes: { name, met }
  const term = q.trim()
  // an exercise found online, as a row that can be picked and logged
  const toRows = (list) => {
    const have = new Set(index.map((e) => e.item.name.toLowerCase()))
    return list.filter((x) => !have.has(x.name.toLowerCase())).map((x) => {
      if (x.kind === 'minutes') return { key: 'ai-' + x.name, kind: 'aimin', item: { name: x.name, emoji: x.emoji }, met: x.met, dose: 'by minutes' }
      const item = { name: x.name, emoji: x.emoji, kind: x.kind, sets: 3, ...(x.kind === 'time' ? { sec: 30 } : { reps: 10 }), ...(x.weighted ? { kg: 5 } : {}), ...(x.each ? { each: true } : {}), rest: 60, met: x.met }
      return { key: 'ai-' + x.name, kind: 'lib', ai: true, item, dose: doseOf(item) }
    })
  }
  const [force, setForce] = useState('') // "Not it? Search online" was tapped for this search
  const thin = found.filter((r) => r.score >= 40).length < 2 || force === term.toLowerCase()
  useEffect(() => {
    if (term.length < 3 || !thin) { setAi({ busy: false, results: null, q: '' }); return }
    const key = term.toLowerCase()
    if (exSeen(key)) { setAi({ busy: false, results: toRows(exSeen(key)), q: key }); return }
    setAi((a) => ({ ...a, busy: true }))
    let live = true
    const t = setTimeout(async () => {
      try {
        const list = cleanExercises((await askFood({ mode: 'exercise', q: term })).results)
        keepEx(key, list)
        if (live) setAi({ busy: false, results: toRows(list), q: key })
      } catch { if (live) setAi({ busy: false, results: [], q: key }) }
    }, 600)
    return () => { live = false; clearTimeout(t) }
  }, [term, thin]) // eslint-disable-line react-hooks/exhaustive-deps
  // "More options": other versions of the exercise, fetched only when asked for
  const [more, setMore] = useState({ q: '', busy: false, err: '' })
  async function moreOptions() {
    const key = term.toLowerCase(), have = exSeen(key) ?? []
    setMore({ q: key, busy: true, err: '' })
    try {
      const names = new Set(have.map((x) => x.name.toLowerCase()))
      const extra = cleanExercises((await askFood({ mode: 'exercise', q: term, have: have.map((x) => x.name) })).results, 6).filter((x) => !names.has(x.name.toLowerCase()))
      const all = [...have, ...extra]
      keepEx(key, Object.assign(all, { more: true }))
      setAi({ busy: false, results: toRows(all), q: key })
      setMore({ q: key, busy: false, err: extra.length ? '' : 'No other versions found.', done: true })
    } catch (e) { setMore({ q: key, busy: false, err: e.message || 'Couldn’t get more options just now.' }) }
  }
  const online = ai.results ?? []
  const pick = (r) => { if (r.kind === 'aimin') { setAiAct({ name: r.item.name, met: r.met }); setType('custom') } else if (r.kind === 'act') { setAiAct(null); setType(r.type) } else pickOwn(r) }
  const deposit = (w) => {
    if (keep && own?.kind === 'lib' && onKeep) {
      const id = `r${Date.now().toString(36)}`
      onKeep({ ...it, id })
      return onSave({ ...w, rid: id }) // counts as today's tick for the new routine item
    }
    onSave(w)
  }
  // logged today: off the Yours and partner lists until tomorrow (still findable by search)
  const doneNames = new Set(logged.map((w) => String(w.label ?? w.item?.name ?? '').toLowerCase()).filter(Boolean))
  const isDone = (m) => m.done || doneNames.has(String(m.item.name ?? '').toLowerCase())
  const mineLeft = mine.filter((m) => !isDone(m)), theirsLeft = theirs.filter((m) => !isDone(m))
  const ownW = it ? routineWorkout(it) : null
  const ownKcal = ownW ? workoutKcal(ownW, profile.weight) : 0
  const drag = useSheetDrag(onClose)
  // Back from a chosen exercise returns to the list first
  useEscape(() => { if (own && !start) setOwn(null); else if (type) setType(null); else onClose() })
  const [f, setF] = useState({ min: '', sec: '', sets: '1', reps: '', kg: '' })
  const def = WORKOUTS.find((w) => w.id === type)
  const entry = def ? { type, min: +f.min, sec: +f.sec, sets: +f.sets || 1, reps: +f.reps, kg: +f.kg, ...(def.kind === 'weights' ? { rest: 60 } : {}), ...(type === 'custom' && aiAct ? { met: aiAct.met } : {}) } : null
  const kcal = entry ? workoutKcal(entry, profile.weight) : 0
  const mins = entry ? workoutMinutes(entry) : 0
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value.replace(/[^\d.]/g, '') }))

  return createPortal(
    <div className="sheet-wrap" onClick={onClose}>
      <div className="sheet" style={drag.style} onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Log a workout">
        <div className="grabber-zone" {...drag.handle}><div className="grabber" /></div>
        <div className="sheet-head">
          <div>
            <p className="muted">Workouts earn calories</p>
            <h2>{own ? `${it.emoji} ${it.name}` : def ? `${def.emoji} ${type === 'custom' && aiAct ? aiAct.name : def.label}` : 'What did you do?'}</h2>
          </div>
          <button className="icon-btn" onClick={own && !start ? () => setOwn(null) : def ? () => setType(null) : onClose} aria-label={(own && !start) || def ? 'Back' : 'Close'}><IconClose /></button>
        </div>

        {own ? (
          <>
            <div className="ex-move slim">
              {hasMove(it.ex) && <Move id={it.ex} label={`How ${it.name} moves`} />}
              <WatchHow name={it.name} />
            </div>
            <div className="card rt-adjust own-adjust">
              <Stepper label="Sets" value={it.sets} min={1} max={20} onChange={(v) => setIt({ ...it, sets: v })} />
              {it.kind === 'time'
                ? <Stepper label="Seconds" value={it.sec} step={5} min={5} max={600} onChange={(v) => setIt({ ...it, sec: v })} />
                : <Stepper label="Reps" value={it.reps} min={1} max={100} onChange={(v) => setIt({ ...it, reps: v })} />}
              {it.kg != null && <Stepper label={kgLabel(it)} unit="kg" value={it.kg} step={0.5} min={0} max={300} hint={kgHint(it)} onChange={(v) => setIt({ ...it, kg: v })} />}
            </div>
            <p className="earn-line"><b className="pos">+{fmt(ownKcal)} kcal</b> earned<span> · about {Math.round(ownW.min)} min with rests</span></p>
            {own.done && <p className="fine center">Already done once today. This logs it again.</p>}
            {own.kind === 'lib' && onKeep && (
              <label className="keep-food"><input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} />
                <span>Save to <b>My routine</b>, ready to deposit next time</span></label>
            )}
            <button className="btn-primary" onClick={() => deposit({ ...ownW, ...(own.done || own.kind === 'lib' ? { rid: undefined } : {}) })}>Deposit {fmt(ownKcal)} kcal</button>
            <p className="fine">{own.kind === 'lib' ? 'Set it to what you actually did.' : 'Change the numbers for today only. To change your usual amounts, use Adjust in My routine on the Train tab.'}</p>
          </>
        ) : !def ? (
          <>
          <label className="field has-clear ws-search">
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search, e.g. squats, cycling, curls…" aria-label="Search exercises" autoComplete="off" enterKeyHint="search" />
            {q && <button type="button" className="field-clear" aria-label="Clear search" onClick={(e) => { e.preventDefault(); setQ('') }}><IconClose size={18} /></button>}
          </label>
          {q.trim() ? (() => {
            // one list, laid out like the food search: yours, the app's own, then online
            const row = (r) => (
              <button key={r.key} className={`suggest-row ws-row ${r.done ? 'done' : ''}`} onClick={() => pick(r)}>
                <span className="w-emoji small" aria-hidden="true">{r.item.emoji}</span>
                <span><b><Hl text={r.item.name} q={q} /></b><small>{r.kind === 'mine' ? (r.done ? 'Done today ✓' : r.dose) : r.from ? `${r.from}’s · ${r.dose}` : r.kind === 'lib' ? r.dose : r.kind === 'aimin' ? 'by minutes' : `by ${r.dose}`}</small></span>
                {r.kind === 'act' || r.kind === 'aimin' ? <span className="ws-go">›</span> : <span className="suggest-kcal pos">+{fmt(workoutKcal(routineWorkout(r.item), profile.weight))}<i>kcal</i></span>}
              </button>
            )
            const yours = found.filter((r) => r.kind === 'mine' || r.from)
            const rest = found.filter((r) => !yours.includes(r))
            const asked = ai.busy || ai.results != null
            return (
              <div className="card suggest ws-suggest">
                {yours.length > 0 && <p className="sg-h">Yours</p>}
                {yours.map(row)}
                {rest.length > 0 && yours.length > 0 && <p className="sg-h">More</p>}
                {rest.map(row)}
                {(ai.busy || online.length > 0) && <p className="sg-h">Online · AI estimate</p>}
                {ai.busy && !online.length && <div className="sg-skel" aria-label="Checking online"><i /><i /></div>}
                {online.map(row)}
                {more.q === term.toLowerCase() && more.busy && <div className="sg-skel" aria-label="Getting more options"><i /><i /></div>}
                {online.length > 0 && !ai.busy && !(more.q === term.toLowerCase() && (more.busy || more.done)) && (exSeen(term.toLowerCase())?.length ?? 0) <= 4 && (
                  <button className="suggest-ai" onClick={moreOptions}>{more.q === term.toLowerCase() && more.err ? more.err : 'More options: other versions'}</button>
                )}
                {asked && !ai.busy && !online.length && !found.length && <p className="sg-h">No match for “{term}”</p>}
                {!asked && term.length >= 3 && (
                  <button className="suggest-ai" onClick={() => setForce(term.toLowerCase())}>{found.length ? `Not it? Search online for “${term}”` : `Search online for “${term}”`}</button>
                )}
                {(!found.length || asked) && !ai.busy && (
                  <button className="suggest-ai" onClick={() => { setAiAct(null); setType('custom') }}>Log “{term}” by minutes instead</button>
                )}
              </div>
            )
          })() : (<>
          {onSteps && <StepsCard steps={+steps || 0} at={stepsAt} weight={profile.weight} onSteps={onSteps} />}
          {logged.length > 0 && (() => {
            const kc = (w) => Math.round(w.kcal ?? workoutKcal(w, profile.weight))
            const total = logged.reduce((a, w) => a + kc(w), 0)
            return (
              <div className="already ws-logged" aria-label="Logged today">
                <b>✓ Logged today · +{fmt(total)} kcal</b>
                <ul>{logged.map((w, i) => {
                  const def = WORKOUTS.find((x) => x.id === w.type)
                  return <li key={w.id ?? i}><span>{w.item?.emoji ?? def?.emoji ?? '💪'} {w.label ?? def?.label ?? 'Workout'} <small>{describeWorkout(w)}</small></span><b>+{fmt(kc(w))}</b></li>
                })}</ul>
                <small>Did more? Search for it above to log it again. To change or remove one, use Deposits on Today.</small>
              </div>
            )
          })()}
          <h3 className="ex-h">Yours <small>{mineLeft.length ? 'Tap to log' : ''}</small></h3>
          {mine.length > 0 && mineLeft.length === 0 && <p className="ws-empty">All your saved workouts are logged today 🎉 They’ll be back here tomorrow.</p>}
          {mine.length === 0 && <p className="ws-empty">Nothing saved yet. Search an exercise above, and tick <b>Save to My routine</b> when you deposit it. It’ll wait here for next time.</p>}
          {mineLeft.length > 0 && (
            <>
              <div className="card mine-list">
                {mineLeft.map((m) => (
                  <button key={m.key} className="mine-row" onClick={() => pickOwn(m)}>
                    <span className="w-emoji small">{m.item.emoji}</span>
                    <span className="ex-main"><b>{m.item.name}</b><small>{m.dose}</small></span>
                    <span className="pos">+{fmt(workoutKcal(routineWorkout(m.item), profile.weight))}<small>kcal</small></span>
                  </button>
                ))}
              </div>
            </>
          )}
          {theirsLeft.length > 0 && (
            <>
              <h3 className="ex-h">🤝 Saved by {theirsLeft[0].from} <small>Tap one to log it for you</small></h3>
              <div className="card mine-list">
                {theirsLeft.map((m) => (
                  <button key={m.key} className="mine-row" onClick={() => pickOwn(m)}>
                    <span className="w-emoji small">{m.item.emoji}</span>
                    <span className="ex-main"><b>{m.item.name}</b><small>{m.dose}</small></span>
                    <span className="pos">+{fmt(workoutKcal(routineWorkout(m.item), profile.weight))}<small>kcal</small></span>
                  </button>
                ))}
              </div>
            </>
          )}
          <h3 className="ex-h">Everything else</h3>
          <div className="workout-grid">
            {WORKOUTS.map((w) => (
              <button key={w.id} className="workout-choice" onClick={() => { setAiAct(null); setType(w.id) }}>
                <span className="w-emoji">{w.emoji}</span>
                <span>{w.label}</span>
              </button>
            ))}
          </div>
          </>)}
          </>
        ) : (
          <>
            <div className="card form-list">
              {def.kind === 'min' && <Line label="Minutes"><In v={f.min} on={set('min')} ph="20" /></Line>}
              {(def.kind === 'sec' || def.kind === 'reps' || def.kind === 'weights') && <Line label="Sets"><In v={f.sets} on={set('sets')} ph="3" /></Line>}
              {def.kind === 'sec' && <Line label="Seconds per set"><In v={f.sec} on={set('sec')} ph="30" /></Line>}
              {(def.kind === 'reps' || def.kind === 'weights') && <Line label="Reps per set"><In v={f.reps} on={set('reps')} ph="15" /></Line>}
              {def.kind === 'weights' && <Line label="Weight of each dumbbell"><In v={f.kg} on={set('kg')} ph="5" unit="kg each" decimal /></Line>}
              {def.kind === 'weights' && <p className="fine line-hint">{+f.kg > 0 ? `Using two? ${+f.kg} kg each is ${+f.kg * 2} kg in total. ` : ''}Type the number printed on one dumbbell, whether you hold one or two.</p>}
            </div>
            <p className="earn-line">
              <b className="pos">+{fmt(kcal)} kcal</b> earned
              {mins > 0 && <span> · about {mins < 1 ? `${Math.round(mins * 60)} s` : `${Math.round(mins)} min`} {def.kind === 'weights' ? 'with 1-minute rests' : 'of effort'}</span>}
            </p>
            <button className="btn-primary" disabled={kcal <= 0 && mins <= 0} onClick={() => onSave({ ...entry, kcal, ...(type === 'custom' && (aiAct || q.trim()) ? { label: aiAct?.name ?? q.trim().replace(/^./, (c) => c.toUpperCase()) } : {}) })}>
              {kcal > 0 ? `Deposit ${fmt(kcal)} kcal` : 'Log it'}
            </button>
            <p className="fine">Estimates use your weight ({profile.weight || '—'} kg) and standard exercise intensity values.</p>
          </>
        )}
      </div>
    </div>
  , document.body
  )
}

// Steps: add a walk with one tap, or type the total from a phone or watch
export const STEP_ADDS = [500, 1000, 2500, 5000]
function StepsCard({ steps, at, weight, onSteps }) {
  const [v, setV] = useState('')
  const [mode, setMode] = useState('add') // add steps on top, or set the day's total
  const n = Math.max(0, Math.round(+v || 0))
  const kcal = Math.round(earned({ steps }, weight).steps)
  const ok = v !== '' && (mode === 'add' ? n > 0 : n !== steps)
  const save = () => {
    if (!ok) return
    if (mode === 'add') { onSteps(steps + n, { added: n }); setV('') } // stays open for more
    else onSteps(n)
  }
  const synced = at ? new Date(at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : null
  return (
    <div className="card ws-steps">
      <div className="wss-top">
        <span className="w-emoji small">👣</span>
        <span className="ex-main"><b>{fmt(steps)} steps today</b><small>{synced ? `Synced from iPhone at ${synced}` : 'Tap to add a walk, or type below'}</small></span>
        {kcal > 0 && <span className="pos">+{fmt(kcal)}<small>kcal</small></span>}
      </div>
      <div className="wss-add" role="group" aria-label="Add steps">
        {STEP_ADDS.map((a) => <button key={a} className="chip" onClick={() => onSteps(steps + a, { added: a })}>+{fmt(a)}</button>)}
      </div>
      <div className="seg wss-mode" role="radiogroup" aria-label="What to type">
        {[['add', 'Add steps'], ['set', 'Set today’s total']].map(([k, l]) => <button key={k} role="radio" aria-checked={mode === k} className={mode === k ? 'on' : ''} onClick={() => { setMode(k); setV('') }}>{l}</button>)}
      </div>
      <div className="wss-type">
        <input id="wss-total" type="number" inputMode="numeric" min="0" value={v} aria-label={mode === 'add' ? 'Steps to add' : 'Total steps today'}
          placeholder={mode === 'add' ? 'e.g. 3,200' : steps ? fmt(steps) : 'e.g. 8,000'}
          onChange={(e) => setV(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') save() }} />
        <button className="btn-primary" disabled={!ok} onClick={save}>{mode === 'add' ? 'Add' : 'Save'}</button>
      </div>
      {mode === 'add' && n > 0 && <p className="wss-then">{fmt(steps)} + {fmt(n)} = <b>{fmt(steps + n)} steps</b></p>}
    </div>
  )
}

function Line({ label, children }) {
  const kids = Children.map(children, (c) => (isValidElement(c) && c.type === In && !c.props['aria-label'] ? cloneElement(c, { 'aria-label': label }) : c))
  return <div className="line"><span className="line-label">{label}</span>{kids}</div>
}
function In({ v, on, ph, unit, decimal, 'aria-label': al }) {
  return (
    <label className="num-in">
      <input inputMode={decimal ? 'decimal' : 'numeric'} value={v} onChange={on} placeholder={ph} aria-label={al} />
      {unit && <span>{unit}</span>}
    </label>
  )
}
