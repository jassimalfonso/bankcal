import { createPortal } from 'react-dom'
import { useEffect, useRef, useState } from 'react'
import { fmt, workoutKcal } from '../calc'
import { IconClose } from '../icons'
import { useEscape, useSheetDrag } from '../motion'
import { useRepeat } from '../Hold'
import Move, { WatchHow, hasMove } from '../Moves'
import { EFFORTS, kgHint, kgLabel, kgText, routineWorkout } from '../training'
import { play } from '../sound'

const uid = () => crypto.randomUUID?.() ?? String(Math.random())

// Doing an exercise now: one set at a time, with a quiet countdown for each rest (and for holds).
// Timed from the clock, so it stays right if the phone dims or the app is in the background.
// In a guided session it also gets `step` ({ n, of, next }: where you are) and `how`
// ({ steps, cues, variant, dose, verb }: how to do the move), plus onSkip to pass on a move.
export function SetPlayer({ it, onClose, onDone, step = null, how = null, onSkip = null }) {
  const drag = useSheetDrag(onClose)
  useEscape(onClose)
  const sets = +it.sets || 1, rest = it.rest ?? 60, timed = it.kind === 'time'
  const [set, setSet] = useState(1)
  const [phase, setPhase] = useState('work') // work → (ready → hold) → rest → work …
  const [end, setEnd] = useState(0) // when the running countdown finishes
  const [left, setLeft] = useState(0)
  const [paused, setPaused] = useState(false)
  const [showHow, setShowHow] = useState(true)
  const span = useRef(1)
  const run = (seconds, next) => { span.current = Math.max(1, seconds); setEnd(Date.now() + seconds * 1000); setLeft(seconds); setPaused(false); setPhase(next) }
  const ping = (pattern) => { try { navigator.vibrate?.(pattern) } catch { /* ignore */ } }
  const afterSet = () => {
    if (set >= sets) { ping([20, 60, 20]); onDone(); return }
    if (rest > 0) run(rest, 'rest'); else { setSet(set + 1); setPhase('work') }
  }
  useEffect(() => {
    if (phase === 'work' || paused) return
    const t = setInterval(() => {
      const s = Math.max(0, Math.ceil((end - Date.now()) / 1000))
      setLeft(s)
      if (s > 0) return
      clearInterval(t)
      ping(phase === 'ready' ? 60 : 30)
      if (phase === 'ready') { play('pop'); run(+it.sec || 30, 'hold') } // go!
      else if (phase === 'hold') { play('tick'); afterSet() }
      else { play('pop'); setSet((n) => n + 1); setPhase('work') }
    }, 200)
    return () => clearInterval(t)
  }, [phase, end, paused]) // eslint-disable-line react-hooks/exhaustive-deps
  const pause = () => { setPaused(true); setLeft(Math.max(1, Math.ceil((end - Date.now()) / 1000))) }
  const resume = () => { setEnd(Date.now() + left * 1000); setPaused(false) }
  // keep the screen awake while training, where the phone allows it
  useEffect(() => {
    let lock = null
    const ask = () => navigator.wakeLock?.request('screen').then((l) => { lock = l }).catch(() => {})
    ask()
    const back = () => { if (document.visibilityState === 'visible') ask() } // phones drop the lock when you switch apps
    document.addEventListener('visibilitychange', back)
    return () => { document.removeEventListener('visibilitychange', back); lock?.release?.().catch(() => {}) }
  }, [])
  const dose = how?.dose ?? (timed ? `${it.sec} seconds` : `${it.reps} reps${it.each ? ' each side' : ''}`)
  const verb = how?.verb ?? 'Hold'
  const mm = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`
  const R = 54, C = 2 * Math.PI * R
  return createPortal(
    <div className="sheet-wrap" onClick={onClose}>
      <div className="sheet set-player" style={drag.style} onClick={(e) => e.stopPropagation()} role="dialog" aria-label={`Doing ${it.name}`}>
        <div className="grabber-zone" {...drag.handle}><div className="grabber" /></div>
        <div className="sheet-head">
          <div><p className="muted">{step ? `Exercise ${step.n} of ${step.of} · ` : ''}Set {Math.min(set, sets)} of {sets}</p><h2>{it.emoji} {it.name}</h2></div>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><IconClose /></button>
        </div>
        {step && <div className="sp-prog" role="img" aria-label={`Exercise ${step.n} of ${step.of}`}><i style={{ width: `${((step.n - 1 + (Math.min(set, sets) - 1 + (phase === 'rest' ? 1 : 0)) / sets) / step.of) * 100}%` }} /></div>}
        <div className="sp-dots" aria-hidden="true">{Array.from({ length: sets }, (_, i) => <i key={i} className={i + 1 < set || (i + 1 === set && phase === 'rest') ? 'done' : i + 1 === set ? 'now' : ''} />)}</div>
        {phase === 'work' ? (
          <>
            {hasMove(it.ex) && <div className="ex-move slim"><Move id={it.ex} label={`How ${it.name} moves`} /></div>}
            <p className="sp-dose"><b>{dose}</b>{it.kg ? ` · ${kgText(it)}` : ''}</p>
            {how?.variant && <p className="sp-variant">{how.variant}</p>}
            {how?.steps?.length > 0 && (showHow ? (
              <div className="sp-how">
                <ol>{how.steps.map((x) => <li key={x}>{x}</li>)}</ol>
                {how.cues?.length > 0 && <p>✅ {how.cues.join(' · ')}</p>}
              </div>
            ) : <button className="link-btn sp-how-btn" onClick={() => setShowHow(true)}>Show me how again</button>)}
            {timed
              ? <button className="btn-primary" onClick={() => { play('pop'); setShowHow(false); run(3, 'ready') }}>▶ Start {it.sec} s timer</button>
              : <button className="btn-primary" onClick={() => { setShowHow(false); afterSet() }}>{set >= sets ? (step && step.n < step.of ? 'Done · next exercise' : step ? 'Done · finish workout' : 'Finish · log it') : rest > 0 ? `Done · rest ${rest} s` : 'Done · next set'}</button>}
            {onSkip && <button className="link-btn sp-skip" onClick={onSkip}>Skip this exercise</button>}
            {step?.next && <p className="fine sp-next">Up next: {step.next}</p>}
          </>
        ) : (
          <>
            <div className={`sp-ring ${phase} ${paused ? 'paused' : ''}`} role="timer" aria-live="off" aria-label={`${phase === 'rest' ? 'Rest' : phase === 'ready' ? 'Get ready' : verb}: ${left} seconds left`}>
              <svg viewBox="0 0 128 128" aria-hidden="true"><circle className="bg" cx="64" cy="64" r={R} /><circle className="fg" cx="64" cy="64" r={R} strokeDasharray={C} strokeDashoffset={C * (1 - Math.min(1, left / span.current))} /></svg>
              <div><b>{phase === 'ready' ? left : mm}</b><small>{paused ? 'Paused' : phase === 'rest' ? 'Rest' : phase === 'ready' ? 'Get ready' : verb}</small></div>
            </div>
            {phase === 'hold' && hasMove(it.ex) && <div className="ex-move slim tiny"><Move id={it.ex} label={`How ${it.name} moves`} /></div>}
            {phase === 'rest' ? (
              <div className="sp-btns">
                <button className="btn-soft" onClick={() => { span.current += 15; if (paused) setLeft(left + 15); else setEnd(end + 15000) }}>+15 s</button>
                <button className="btn-soft" onClick={() => { setSet(set + 1); setPhase('work') }}>Skip rest</button>
              </div>
            ) : phase === 'hold' ? (
              <div className="sp-btns">
                <button className="btn-soft" onClick={paused ? resume : pause}>{paused ? '▶ Resume' : 'Pause'}</button>
                <button className="btn-soft" onClick={afterSet}>Done early</button>
              </div>
            ) : <div className="sp-btns"><button className="btn-soft" onClick={() => setPhase('work')}>Cancel</button></div>}
            {phase === 'rest' && <p className="fine sp-next">Next: set {set + 1} of {sets} · {dose}</p>}
          </>
        )}
      </div>
    </div>
  , document.body)
}

// − number +. The number itself can be tapped and typed (handy for weights like 12.5 or 37),
// and − or + can be held to keep counting. `hint` is a small line underneath, e.g. what the
// weight means.
export function Stepper({ label, value, unit, step = 1, min = 0, max = 999, onChange, hint = '' }) {
  const whole = step % 1 === 0
  const clamp = (v) => Math.max(min, Math.min(max, v))
  const set = (v) => onChange(clamp(Math.round(v * 2) / 2))
  const [typing, setTyping] = useState(null) // the text while the number is being typed
  // keep − or + pressed and it keeps counting
  const less = useRepeat(() => set(value - step), value <= min)
  const more = useRepeat(() => set(value + step), value >= max)
  const type = (e) => {
    const t = e.target.value.replace(',', '.').replace(whole ? /\D/g : /[^\d.]/g, '').replace(/(\..*)\./g, '$1').slice(0, 6)
    setTyping(t)
    const n = parseFloat(t)
    if (Number.isFinite(n)) onChange(clamp(whole ? Math.round(n) : Math.round(n * 100) / 100))
  }
  return (
    <div className={`stepper ${hint ? 'has-hint' : ''}`}>
      <span>{label}</span>
      <div>
        <button type="button" className="holdable pm minus" {...less} disabled={value <= min} aria-label={`Less ${label.toLowerCase()}`} />
        <label className="st-val">
          <input inputMode={whole ? 'numeric' : 'decimal'} enterKeyHint="done" value={typing ?? String(value)} aria-label={`${label}${unit ? `, in ${unit}` : ''}. Tap to type`}
            onFocus={(e) => { setTyping(String(value)); const el = e.target; setTimeout(() => el.select(), 0) }} onChange={type} onBlur={() => setTyping(null)}
            onKeyDown={(e) => { if (e.key === 'Enter') e.target.blur() }} />
          {unit ? <small>{unit}</small> : null}
        </label>
        <button type="button" className="holdable pm plus" {...more} disabled={value >= max} aria-label={`More ${label.toLowerCase()}`} />
      </div>
      {hint && <p className="st-hint">{hint}</p>}
    </div>
  )
}

// The set of exercises you always do. Tick each one as you finish it: it's logged and
// its calories are added to today's budget. Untick to take it back.
export function RoutineCard({ profile, updateProfile, dayLog, setDay, today, celebrate, onCreate }) {
  const items = profile.routine ?? []
  const workouts = dayLog.workouts ?? []
  const [edit, setEdit] = useState(null)
  const [playing, setPlaying] = useState(null) // a routine exercise being done now, set by set
  const isDone = (it) => workouts.some((w) => w.rid === it.id)
  const kcalOf = (it) => workoutKcal(routineWorkout(it), profile.weight)
  const doneItems = items.filter(isDone)
  const burned = workouts.filter((w) => items.some((it) => it.id === w.rid)).reduce((a, w) => a + workoutKcal(w, profile.weight), 0)

  const toggle = (it) => {
    if (isDone(it)) { setDay(today, { workouts: workouts.filter((w) => w.rid !== it.id) }); return }
    setDay(today, { workouts: [...workouts, { id: uid(), ...routineWorkout(it) }] })
    navigator.vibrate?.(12)
    if (doneItems.length + 1 === items.length && items.length > 1) celebrate?.(`Routine done! +${fmt(burned + kcalOf(it))} kcal 💪`)
  }
  const change = (id, patch) => updateProfile({ routine: items.map((it) => (it.id === id ? { ...it, ...patch } : it)) })
  const remove = (id) => { updateProfile({ routine: items.filter((it) => it.id !== id) }); setEdit(null) }
  const move = (i, d) => { const next = [...items]; [next[i], next[i + d]] = [next[i + d], next[i]]; updateProfile({ routine: next }) }

  return (
    <>
      <div className="block-head">
        <h2 className="group-title">My routine</h2>
        {items.length > 0 && <span className="rt-sum">{doneItems.length} of {items.length} done{burned > 0 ? <b className="pos"> · +{fmt(burned)} kcal</b> : null}</span>}
      </div>
      {items.length === 0 ? (
        <div className="card rt-empty">
          <p><b>Build the set you always do.</b> Open any exercise below and tap <b>Add to my routine</b>, or create your own. Then just tick each one off as you train.</p>
          <button className="btn-soft" onClick={onCreate}>＋ Create my own exercise</button>
        </div>
      ) : (
        <div className="card rt-list">
          {items.map((it, i) => {
            const done = isDone(it), open = edit === it.id
            const dose = it.kind === 'time' ? `${it.sets} × ${it.sec} s` : `${it.sets} × ${it.reps}${it.each ? ' each side' : ''}`
            return (
              <div className={`rt ${done ? 'done' : ''}`} key={it.id}>
                <div className="rt-row">
                  <button className="rt-tick" onClick={() => toggle(it)} aria-pressed={done} aria-label={`${done ? 'Untick' : 'Tick'} ${it.name}`}>
                    <span className={`check big ${done ? 'on' : ''}`} aria-hidden="true" />
                  </button>
                  <button className="rt-main" onClick={() => setEdit(open ? null : it.id)} aria-expanded={open}>
                    <b>{it.emoji} {it.name}</b>
                    <small>{dose}{it.kg ? ` · ${kgText(it)}` : ''} · <span className="pos">+{fmt(kcalOf(it))} kcal</span></small>
                  </button>
                  {!done && <button className="rt-play" onClick={() => setPlaying(it)} aria-label={`Start ${it.name} with a rest timer`}>▶</button>}
                  <button className="rt-edit" onClick={() => setEdit(open ? null : it.id)} aria-label={`${open ? 'Close' : 'Adjust'} ${it.name}`}>{open ? 'Close' : 'Adjust'}</button>
                </div>
                {open && (
                  <div className="rt-adjust">
                    <Stepper label="Sets" value={it.sets} min={1} max={20} onChange={(v) => change(it.id, { sets: v })} />
                    {it.kind === 'time'
                      ? <Stepper label="Seconds" value={it.sec} step={5} min={5} max={600} onChange={(v) => change(it.id, { sec: v })} />
                      : <Stepper label="Reps" value={it.reps} min={1} max={100} onChange={(v) => change(it.id, { reps: v })} />}
                    {it.kg != null && <Stepper label={kgLabel(it)} unit="kg" value={it.kg} step={0.5} min={0} max={300} hint={kgHint(it)} onChange={(v) => change(it.id, { kg: v })} />}
                    <Stepper label="Rest" unit="s" value={it.rest ?? 60} step={15} min={0} max={300} onChange={(v) => change(it.id, { rest: v })} />
                    <div className="rt-tools">
                      <button onClick={() => move(i, -1)} disabled={i === 0}>↑ Move up</button>
                      <button onClick={() => move(i, 1)} disabled={i === items.length - 1}>↓ Move down</button>
                      <button className="danger" onClick={() => remove(it.id)}>Remove</button>
                    </div>
                    {done && <p className="fine">Already ticked today. Changes apply from the next time you tick it.</p>}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
      {playing && <SetPlayer it={items.find((x) => x.id === playing.id) ?? playing} onClose={() => setPlaying(null)} onDone={() => { const it = items.find((x) => x.id === playing.id); if (it && !isDone(it)) toggle(it); setPlaying(null) }} />}
      {items.length > 0 && <p className="fine">Tap ▶ to go set by set with a rest timer, or just tick an exercise when you finish it. Either way it’s logged and its calories are added to today’s budget. Calories depend on time and effort; heavier weights change them only slightly.</p>}
    </>
  )
}

const EMOJIS = ['✅', '💪', '🏋️', '🦵', '🤸', '🧘', '🚴', '🏃', '🥊', '🧗', '⛹️', '🪢']

// Create or edit one of your own exercises.
export function CustomSheet({ initial: given, weight, inRoutine, existing = [], onSave, onDelete, onAddRoutine, onLog, onOpen, notify, onClose }) {
  const drag = useSheetDrag(onClose)
  useEscape(onClose)
  const initial = given?.id ? given : null // an exercise without an id is a new one prefilled from search
  const [c, setC] = useState(given ?? { name: '', emoji: '✅', kind: 'reps', weighted: false, met: 3.8 })
  const set = (patch) => setC((x) => ({ ...x, ...patch }))
  // new exercises go straight into the routine (that's where they're used); edits leave it as is
  const [toRoutine, setToRoutine] = useState(!initial)
  const twin = !initial && existing.find((x) => x.name.trim().toLowerCase() === c.name.trim().toLowerCase())
  const valid = c.name.trim().length > 1 && !twin
  const sets = +c.sets || 3, reps = +c.reps || 10, sec = +c.sec || 30, kg = c.kg != null ? +c.kg : 5
  const sample = { id: 'x', name: c.name, kind: c.kind, sets, reps, sec, rest: 60, met: c.met }
  const saved = () => { const out = { ...c, name: c.name.trim(), id: c.id ?? `c${Date.now().toString(36)}` }; onSave(out); return out }
  return createPortal(
    <div className="sheet-wrap" onClick={onClose}>
      <div className="sheet custom-sheet" style={drag.style} onClick={(e) => e.stopPropagation()} role="dialog" aria-label={initial ? 'Edit my exercise' : 'Create my own exercise'}>
        <div className="grabber-zone" {...drag.handle}><div className="grabber" /></div>
        <div className="sheet-head">
          <div><p className="muted">My exercise</p><h2>{initial ? 'Edit exercise' : 'Create my own'}</h2></div>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><IconClose /></button>
        </div>

        <label className="field"><span>Name</span>
          <input value={c.name} onChange={(e) => set({ name: e.target.value.slice(0, 40) })} placeholder="e.g. Hammer curl…" aria-label="Exercise name" autoComplete="off" />
        </label>
        <div className="emoji-row" role="radiogroup" aria-label="Icon">
          {EMOJIS.map((e) => <button key={e} role="radio" aria-checked={c.emoji === e} className={c.emoji === e ? 'on' : ''} onClick={() => set({ emoji: e })}>{e}</button>)}
        </div>

        <h3 className="ex-h">How do you count it?</h3>
        <div className="seg two">
          <button className={c.kind === 'reps' ? 'on' : ''} onClick={() => set({ kind: 'reps' })}>Sets and reps</button>
          <button className={c.kind === 'time' ? 'on' : ''} onClick={() => set({ kind: 'time', weighted: false })}>Timed holds</button>
        </div>
        {c.kind === 'reps' && (
          <label className="keep-food"><input type="checkbox" checked={!!c.weighted} onChange={(e) => set({ weighted: e.target.checked, pair: e.target.checked ? (c.pair ?? true) : undefined })} /><span>Uses weights (track kg)</span></label>
        )}

        {c.name.trim().length >= 3 && <WatchHow name={c.name.trim()} />}
        <h3 className="ex-h">Your usual amount</h3>
        <div className="card rt-adjust own-adjust">
          <Stepper label="Sets" value={sets} min={1} max={20} onChange={(v) => set({ sets: v })} />
          {c.kind === 'time'
            ? <Stepper label="Seconds" value={sec} step={5} min={5} max={600} onChange={(v) => set({ sec: v })} />
            : <Stepper label="Reps" value={reps} min={1} max={100} onChange={(v) => set({ reps: v })} />}
          {c.kind === 'reps' && c.weighted && <Stepper label={c.pair === false ? 'Weight' : 'Weight of each dumbbell'} unit="kg" value={kg} step={0.5} min={0} max={300} onChange={(v) => set({ kg: v })} />}
        </div>
        {c.kind === 'reps' && c.weighted && (
          <div className="seg kg-pair" role="radiogroup" aria-label="What the weight means">
            <button role="radio" aria-checked={c.pair !== false} className={c.pair !== false ? 'on' : ''} onClick={() => set({ pair: true })}>Two dumbbells (each)</button>
            <button role="radio" aria-checked={c.pair === false} className={c.pair === false ? 'on' : ''} onClick={() => set({ pair: false })}>One weight (total)</button>
          </div>
        )}
        {c.kind === 'reps' && c.weighted && <p className="fine">{c.pair === false ? 'Type the total you lift: a single dumbbell, the bar with its plates, or the number on the machine.' : `Type the number printed on one dumbbell. ${kg > 0 ? `${kg} kg each is ${kg * 2} kg in total.` : 'It shows as “kg each”.'}`}</p>}
        <p className="fine">This is what gets logged when you tap it. Did more? Tap <b>+1 set</b> on it in Deposits, or log it again and the sets add up.</p>

        <h3 className="ex-h">How hard is it?</h3>
        <div className="effort-list">
          {EFFORTS.map((e) => (
            <button key={e.id} className={`pick ${c.met === e.met ? 'on' : ''}`} onClick={() => set({ met: e.met })} aria-pressed={c.met === e.met}>
              <span><b>{e.label}</b><small>{e.hint}</small></span>
              <span className={`check ${c.met === e.met ? 'on' : ''}`} aria-hidden="true" />
            </button>
          ))}
        </div>
        <p className="fine">At this effort, {sets} set{sets === 1 ? '' : 's'} of {c.kind === 'time' ? `${sec} seconds` : `${reps} reps`} with 1-minute rests burns about <b>{fmt(workoutKcal(routineWorkout(sample), weight))} kcal</b> for you, above what you’d burn resting.</p>

        {twin && (
          <p className="dup-note">You already have <b>{twin.name}</b>. <button className="link-btn" onClick={() => onOpen?.(twin)}>Open it</button></p>
        )}
        {!inRoutine && (
          <label className="keep-food"><input type="checkbox" checked={toRoutine} onChange={(e) => setToRoutine(e.target.checked)} />
            <span><b>Add to my routine</b>, so you can tick it off each time you train</span></label>
        )}
        <div className="custom-actions">
          <button className="btn-primary" disabled={!valid} onClick={() => {
            const out = saved()
            if (toRoutine && !inRoutine) onAddRoutine(out)
            notify?.(initial ? `${out.name} updated` : toRoutine ? `${out.name} saved and added to your routine` : `${out.name} saved. It’s under Mine, and in Deposits`)
            onClose()
          }}>{initial ? 'Save changes' : 'Save exercise'}</button>
          {initial && <button className="btn-soft" onClick={() => { onLog(saved()); onClose() }}>Log it today</button>}
          {initial && <button className="btn-plain danger" onClick={() => { onDelete(initial.id); onClose() }}>Delete this exercise</button>}
        </div>
      </div>
    </div>
  , document.body
  )
}
