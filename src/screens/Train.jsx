import { createPortal } from 'react-dom'
import { useRef, useState } from 'react'
import { KCAL_PER_KG, dayKey, fmt, workoutKcal } from '../calc'
import { IconClose } from '../icons'
import { useEscape, useSheetDrag, useSideFit } from '../motion'
import Move, { WatchHow, hasMove } from '../Moves'
import { EXERCISES, GROUPS, LEVELS, PLANS, TRAIN_DAYS, WEEKDAYS, doseFor, exerciseWords, mySessions, nextSessionIndex, levelFor, recommendPlan, myWorkouts, partnerExercises, exerciseById, routineFromCustom, routineFromExercise, routineWorkout, toSession, toWorkout, weightRange, kgText, kgHint, kgUnit, weightKind, WEIGHT_WORDS } from '../training'
import { CustomSheet, RoutineCard, SetPlayer } from './Routine'

const range = (r) => (r ? `${r[0]}–${r[1]} kg` : null)

export default function Train(props) {
  const { profile, updateProfile, setDay, today, dayLog, celebrate } = props
  const level = profile.level ?? 'beginner'
  const favs = profile.favs ?? []
  const lifts = profile.lifts ?? {}
  const [group, setGroup] = useState('all')
  const [open, setOpen] = useState(null)
  const [browse, setBrowse] = useState(false)
  const active = PLANS.find((p) => p.id === profile.trainPlan?.id)
  const tp = profile.trainPlan
  const done = tp?.done ?? 0
  // your sessions (the plan's, or the ones you changed), which one is next, and which one you're looking at
  const sessions = active ? mySessions(active, tp) : []
  const nextIdx = active ? nextSessionIndex(active, tp) : 0
  const [view, setView] = useState(null)
  const viewIdx = view != null && view < sessions.length ? view : nextIdx
  const session = active ? sessions[viewIdx] : null
  const [editing, setEditing] = useState(false)
  const [picking, setPicking] = useState(false)
  const changed = !!tp?.sessions?.length
  const letter = (i) => String.fromCharCode(65 + i)
  const setSessions = (next, at = tp?.at) => updateProfile({ trainPlan: { ...tp, sessions: next, at: at != null ? Math.min(at, next.length - 1) : undefined } })
  const editSession = (patch) => setSessions(sessions.map((x, i) => (i === viewIdx ? { ...x, ...patch } : { ...x, items: [...x.items] })))
  const toggleInSession = (id) => editSession({ items: session.items.includes(id) ? session.items.filter((x) => x !== id) : [...session.items, id] })
  const moveUp = (i) => { const it = [...session.items]; [it[i - 1], it[i]] = [it[i], it[i - 1]]; editSession({ items: it }) }
  const addSession = () => { const next = [...sessions.map((x) => ({ ...x, items: [...x.items] })), { name: `Session ${letter(sessions.length)}`, items: [] }]; setSessions(next); setView(next.length - 1); setEditing(true) }
  const removeSession = () => { const next = sessions.filter((_, i) => i !== viewIdx); setSessions(next, 0); setView(null) }
  const resetSessions = () => { updateProfile({ trainPlan: { ...tp, sessions: null, at: null } }); setView(null); setEditing(false) }

  const toggleFav = (id) => updateProfile({ favs: favs.includes(id) ? favs.filter((x) => x !== id) : [...favs, id] })
  const setLift = (id, kg) => updateProfile({ lifts: { ...lifts, [id]: kg } })
  // your own version of an exercise: easier/harder level, sets, reps (anything unset follows your level)
  const tweaks = profile.exTweaks ?? {}
  const setTweak = (id, patch) => {
    const t = patch ? { ...tweaks[id], ...patch } : {}
    for (const k of Object.keys(t)) if (t[k] == null || t[k] === '' || (k === 'level' && t[k] === level)) delete t[k]
    const next = { ...tweaks }
    if (Object.keys(t).length) next[id] = t; else delete next[id]
    updateProfile({ exTweaks: next })
  }
  const kgFor = (ex) => lifts[ex.id] ?? weightRange(ex, profile.sex, levelFor(ex, level, tweaks))?.[0] ?? 0

  const log = (exs, session) => {
    const ws = (session ? [session] : exs.map((ex) => toWorkout(ex, level, kgFor(ex), tweaks))).map((w) => ({ id: crypto.randomUUID?.() ?? String(Math.random()), ...w }))
    setDay(today, { workouts: [...(dayLog.workouts ?? []), ...ws] })
    const kcal = ws.reduce((a, w) => a + workoutKcal(w, profile.weight), 0)
    celebrate(session ? `Workout done! +${fmt(kcal)} kcal 💪` : `${exs[0].name} logged, +${fmt(kcal)} kcal`)
  }
  // Guided: go through the session one exercise at a time, with the how-to and a timer
  const [run, setRun] = useState(null) // { key: which session, at: which exercise }
  const [doing, setDoing] = useState(null) // one exercise from the library, done now
  const guide = (ex) => {
    const L = doseFor(ex, level, tweaks)
    return {
      it: routineFromExercise(ex, level, kgFor(ex), tweaks),
      how: { steps: ex.steps, cues: ex.cues, variant: L.variant, dose: ex.log.sec ? L.reps : `${L.reps} reps`, verb: ex.group === 'mobility' || ex.group === 'cardio' ? 'Keep moving' : 'Hold' },
    }
  }
  const runList = session ? session.items.map((id) => exerciseById[id]).filter(Boolean) : []
  const runAt = run && run.key === viewIdx ? Math.min(run.at, runList.length - 1) : 0
  const stepOn = () => { if (runAt + 1 < runList.length) setRun({ key: viewIdx, at: runAt + 1, open: true }); else { setRun(null); finishSession() } }
  const finishSession = () => {
    log(null, toSession(active, session, level, tweaks))
    setView(null)
    updateProfile({ trainPlan: { ...profile.trainPlan, done: done + 1, at: (viewIdx + 1) % sessions.length, last: today, log: [...(profile.trainPlan?.log ?? []), today].slice(-40) } })
  }

  // the plan that fits you: equipment, days a week and what you're after
  const prefs = profile.trainPrefs ?? {}
  const setPref = (patch) => updateProfile({ trainPrefs: { ...prefs, ...patch } })
  const rec = recommendPlan(prefs, level, profile.goal === 'maintain' ? 'maintain' : 'lose')
  const perWeek = (plan, days) => Math.round(days * workoutKcal(toSession(plan, plan.sessions[0], level, tweaks), profile.weight))
  const startPlan = (plan, days) => { updateProfile({ trainPlan: { id: plan.id, done: 0, start: today, days, weekdays: TRAIN_DAYS[days], log: [] } }); setBrowse(false) }
  // this week (Monday to Sunday): how many sessions are done, out of how many planned
  const monday = (() => { const d = new Date(today + 'T12:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return dayKey(d) })()
  // the days you train: any days of the week, weekends too
  const chosen = profile.trainPlan?.weekdays
  const planDays = chosen?.length || Math.max(2, Math.min(5, +profile.trainPlan?.days || active?.days || 3))
  const myDays = chosen?.length ? chosen : (TRAIN_DAYS[planDays] ?? WEEKDAYS.slice(0, planDays))
  const toggleDay = (d) => {
    const next = WEEKDAYS.filter((x) => (x === d ? !myDays.includes(d) : myDays.includes(x)))
    if (next.length) updateProfile({ trainPlan: { ...profile.trainPlan, weekdays: next, days: next.length } })
  }
  const backToBack = myDays.length > 1 && myDays.length < 7 && myDays.some((d) => myDays.includes(WEEKDAYS[(WEEKDAYS.indexOf(d) + 1) % 7]))
  const weekDone = (profile.trainPlan?.log ?? []).filter((k) => k >= monday).length

  // your own exercises and routine
  const customs = profile.customEx ?? []
  const routine = profile.routine ?? []
  const [q, setQ] = useState('')
  const [allEx, setAllEx] = useState(false)
  const [allPlans, setAllPlans] = useState(false)
  const [custom, setCustom] = useState(null) // 'new' or an exercise being edited
  const saveCustom = (c) => updateProfile({
    customEx: customs.some((x) => x.id === c.id) ? customs.map((x) => (x.id === c.id ? c : x)) : [...customs, c],
    // the routine copy follows the name, icon and effort, and any amount that was just changed here
    routine: routine.map((it) => {
      if (it.ex !== c.id) return it
      const was = customs.find((x) => x.id === c.id) ?? {}
      const amounts = Object.fromEntries(['sets', 'reps', 'sec', 'kg'].filter((k) => c[k] != null && c[k] !== was[k] && (k !== 'kg' || c.weighted) && (k !== 'reps' || c.kind === 'reps') && (k !== 'sec' || c.kind === 'time')).map((k) => [k, +c[k]]))
      return { ...it, name: c.name, emoji: c.emoji, met: c.met, ...amounts }
    }),
  })
  const addRoutine = (item, quiet) => { updateProfile({ routine: [...(profile.routine ?? []), item] }); if (!quiet) props.notify(`${item.name} added to your routine`) }
  const inRoutine = (id) => routine.some((it) => it.ex === id)
  const t = q.trim().toLowerCase()
  const match = (e) => !t || e.name.toLowerCase().includes(t) || (e.muscles ?? '').toLowerCase().includes(t)
  const list = EXERCISES.filter((e) => (group === 'all' || e.group === group) && match(e))
  // the full list is long: show the first few until asked, or until a search or filter narrows it
  const short = !allEx && !q.trim() && group === 'all' && list.length > 8
  const mine = group === 'all' || group === 'mine' ? customs.filter(match) : []

  const sideRef = useRef(null)
  useSideFit(sideRef)
  return (
    <>
      <div className="side-col" ref={sideRef}>
      <header className="large-title">
        <div>
          <p className="date">Workouts with good form</p>
          <h1>Train</h1>
        </div>
      </header>

      <div className="seg level-seg" role="radiogroup" aria-label="Your level">
        {LEVELS.map((l) => (
          <button key={l.id} role="radio" aria-checked={level === l.id} className={level === l.id ? 'on' : ''} onClick={() => updateProfile({ level: l.id })}>{l.label}</button>
        ))}
      </div>
      <p className="fine level-hint">{LEVELS.find((l) => l.id === level).hint}. Sets, reps and weights below match this level.</p>

      <RoutineCard {...props} onCreate={() => setCustom('new')} />
      </div>

      {partnerExercises(props.partner, myWorkouts(profile), today).map((pt) => (
        <section key={pt.id} className="block">
          <div className="block-head">
            <h2 className="group-title">🤝 {pt.name}’s exercises</h2>
            {pt.list.some((m) => m.today) || pt.extra.length ? <span className="rt-sum">{pt.list.filter((m) => m.today).length + pt.extra.length} done today</span> : null}
          </div>
          <div className="card mine-list pt-list">
            {pt.list.map((m) => (
              <div key={m.key} className={`pt-row ${m.today ? 'done' : ''}`}>
                <button className="mine-row" onClick={() => props.doWorkout?.(m)} aria-label={`Do ${m.item.name} yourself: ${m.dose}`}>
                  <span className="w-emoji small">{m.item.emoji}</span>
                  <span className="ex-main"><b>{m.item.name}</b><small>{m.today ? `✓ Today${m.today !== 'done' ? ` · ${m.today}` : ''}` : m.dose}</small></span>
                </button>
                {m.mine
                  ? <span className="pt-have">In yours</span>
                  : <button className="pt-add" onClick={() => { updateProfile({ routine: [...(profile.routine ?? []), { ...m.item, id: `r${Date.now().toString(36)}` }] }); props.notify?.(`${m.item.name} added to your routine`) }} aria-label={`Add ${m.item.name} to my routine`}>+ Mine</button>}
              </div>
            ))}
            {pt.extra.map((x) => (
              <div key={x.name} className="pt-row done"><div className="mine-row"><span className="w-emoji small">✓</span><span className="ex-main"><b>{x.name}</b><small>Today{x.d ? ` · ${x.d}` : ''}</small></span></div></div>
            ))}
          </div>
          <p className="fine">Tap one to do it yourself. <b>+ Mine</b> adds it to your routine at {pt.name}’s amounts, which you can then adjust.</p>
        </section>
      ))}

      <h2 className="group-title">Your plan</h2>
      {active && !browse ? (
        <div className="card plan-card">
          <div className="pc-top">
            <span className="pc-emoji">{active.emoji}</span>
            <div><b>{active.name}</b><small>{planDays} day{planDays === 1 ? '' : 's'} a week · about {toSession(active, session, level, tweaks).min} min · {done} session{done === 1 ? '' : 's'} done</small></div>
          </div>
          <div className="pc-week" role="img" aria-label={`This week: ${Math.min(weekDone, planDays)} of ${planDays} sessions done`}>
            <span>This week</span>
            {Array.from({ length: planDays }, (_, i) => <i key={i} className={i < weekDone ? 'on' : ''} />)}
            <small>{weekDone >= planDays ? 'All done. Rest up.' : `${myDays.join(' · ')}`}</small>
          </div>
          <div className="pc-days" role="group" aria-label="Your training days">
            {WEEKDAYS.map((d) => <button key={d} className={`chip ${myDays.includes(d) ? 'on' : ''}`} aria-pressed={myDays.includes(d)} onClick={() => toggleDay(d)}>{d}</button>)}
          </div>
          <p className="fine pc-days-hint">{backToBack ? 'Two days in a row is fine. Go a little lighter on the second one.' : 'Tap the days you’ll train. Weekends count too.'}</p>
          <p className="pc-why"><b>How it helps.</b> {active.why} At {planDays} sessions a week it burns about {fmt(perWeek(active, planDays))} kcal, roughly {(perWeek(active, planDays) * 4.345 / KCAL_PER_KG).toFixed(1)} kg of fat a month if your eating stays the same.</p>
          {(sessions.length > 1 || editing) && (
            <div className="pc-sess" role="tablist" aria-label="Your sessions">
              {sessions.map((x, i) => <button key={i} role="tab" aria-selected={i === viewIdx} className={`chip ${i === viewIdx ? 'on' : ''}`} onClick={() => setView(i)}>{x.name}{i === nextIdx && <i className="pc-dot" aria-label=" (next)" />}</button>)}
              {editing && <button className="chip pc-add" onClick={addSession}>＋ New session</button>}
            </div>
          )}
          <div className="pc-next-row">
            {editing
              ? <input className="pc-name" value={session.name} maxLength={28} aria-label="Session name" onChange={(e) => editSession({ name: e.target.value })} />
              : <p className="pc-next">{viewIdx === nextIdx ? 'Next: ' : ''}<b>{session.name}</b>{viewIdx !== nextIdx ? <span> · fine to do today instead</span> : profile.trainPlan?.last === today ? ' (you’ve already trained today, rest is fine too)' : ''}</p>}
            <button className="link-btn pc-edit" onClick={() => { setEditing(!editing); setPicking(false) }}>{editing ? 'Done' : 'Edit'}</button>
          </div>
          <ul className={`pc-list ${editing ? 'editing' : ''}`}>
            {session.items.map((id, i) => {
              const ex = exerciseById[id]
              if (!ex) return null
              const L = doseFor(ex, level, tweaks), w = weightRange(ex, profile.sex, levelFor(ex, level, tweaks))
              return (
                <li key={id}>
                  <button onClick={() => setOpen(ex)}>
                    <span className="ex-emoji">{ex.emoji}</span>
                    <span className="pc-ex"><b>{ex.name}</b><small>{L.sets} × {L.reps}{w ? ` · ${kgText({ ex: ex.id }, kgFor(ex))}` : ''}{tweaks[id] ? ' · your version' : ''}</small></span>
                    {!editing && <span className="chev" aria-hidden="true">›</span>}
                  </button>
                  {editing && <span className="pc-tools">
                    <button disabled={i === 0} onClick={() => moveUp(i)} aria-label={`Move ${ex.name} up`}>↑</button>
                    <button onClick={() => toggleInSession(id)} aria-label={`Take ${ex.name} out of this session`}>✕</button>
                  </span>}
                </li>
              )
            })}
          </ul>
          {!session.items.length && <p className="empty-line">No exercises yet. Add a few from the library.</p>}
          {editing ? (
            <div className="pc-editbar">
              <button className="btn-soft" onClick={() => setPicking(true)}>＋ Add exercises</button>
              <div className="pc-editlinks">
                {sessions.length > 1 && <button className="link-btn" onClick={removeSession}>Delete this session</button>}
                {changed && <button className="link-btn" onClick={resetSessions}>Back to the plan’s sessions</button>}
              </div>
              <p className="fine">Changes save as you go. Sessions take turns in order; tap a session above to do a different one today.</p>
            </div>
          ) : (
            <>
              {!active.mobility && <p className="fine warmup">Warm up first: 5 minutes of brisk walking or jumping jacks, then a few easy reps of the first move.</p>}
              <button className="btn-primary" disabled={!runList.length} onClick={() => setRun({ key: viewIdx, at: runAt, open: true })}>{run && run.key === viewIdx && runAt > 0 ? `▶ Carry on · exercise ${runAt + 1} of ${runList.length}` : '▶ Start · guide me through it'}</button>
              <button className="btn-soft pc-did" disabled={!session.items.length} onClick={() => { setRun(null); finishSession() }}>I did this workout · +{fmt(workoutKcal(toSession(active, session, level, tweaks), profile.weight))} kcal</button>
              <p className="fine">Guided shows each move, counts your sets and runs the timer for rests and timed moves.</p>
              {changed && <p className="fine pc-nextup">Your own sessions, made from this plan.</p>}
            </>
          )}
          {active.next && <p className="fine pc-nextup">What’s next: {active.next}</p>}
          <button className="link-btn center" onClick={() => setBrowse(true)}>Change plan</button>
        </div>
      ) : (
        <div className="plans">
          <div className="card rec-card">
            <p className="rec-kicker">Recommended for you</p>
            <div className="rec-q"><span>Equipment</span>
              <div className="rec-chips" role="radiogroup" aria-label="Equipment">{[['none', 'None'], ['dumbbells', 'Dumbbells'], ['bar', 'Pull-up bar']].map(([v, l]) => <button key={v} role="radio" aria-checked={rec.kit === v} className={`chip ${rec.kit === v ? 'on' : ''}`} onClick={() => setPref({ kit: v })}>{l}</button>)}</div>
            </div>
            <div className="rec-q"><span>Days a week</span>
              <div className="rec-chips" role="radiogroup" aria-label="Days a week">{[2, 3, 4, 5].map((v) => <button key={v} role="radio" aria-checked={rec.days === v} className={`chip ${rec.days === v ? 'on' : ''}`} onClick={() => setPref({ days: v })}>{v}</button>)}</div>
            </div>
            <div className="rec-q"><span>I want to</span>
              <div className="rec-chips" role="radiogroup" aria-label="What you want">{[['fatloss', 'Lose fat'], ['strength', 'Get stronger'], ['core', 'Core and posture'], ['time', 'Keep it short']].map(([v, l]) => <button key={v} role="radio" aria-checked={rec.focus === v} className={`chip ${rec.focus === v ? 'on' : ''}`} onClick={() => setPref({ focus: v })}>{l}</button>)}</div>
            </div>
            <div className="rec-plan">
              <span className="pc-emoji">{rec.plan.emoji}</span>
              <div><b>{rec.plan.name}</b><small>{rec.days} days a week · about {toSession(rec.plan, rec.plan.sessions[0], level).min} min · {TRAIN_DAYS[rec.days].join(' · ')}</small></div>
            </div>
            <p className="rec-why"><b>Why this one.</b> {rec.reason}</p>
            <p className="rec-why"><b>How it helps.</b> {rec.plan.why} At {rec.days} sessions a week it burns about {fmt(perWeek(rec.plan, rec.days))} kcal, roughly {(perWeek(rec.plan, rec.days) * 4.345 / KCAL_PER_KG).toFixed(1)} kg of fat a month if your eating stays the same.</p>
            {rec.extra && <p className="fine">With {rec.days} days, you could make one of them <b>{rec.extra.name}</b> for variety.</p>}
            <button className="btn-primary" onClick={() => startPlan(rec.plan, rec.days)}>{active?.id === rec.plan.id ? 'Keep this plan' : 'Start this plan'}</button>
          </div>
          <p className="recs-title plans-all">Or pick any plan</p>
          {(allPlans ? PLANS : PLANS.filter((p) => p.id === active?.id || p.id === rec.plan.id).concat(PLANS.filter((p) => p.id !== active?.id && p.id !== rec.plan.id)).slice(0, 2)).map((p) => (
            <button key={p.id} className={`card plan-pick ${active?.id === p.id ? 'on' : ''}`} onClick={() => startPlan(p, p.days)}>
              <span className="pc-emoji">{p.emoji}</span>
              <span><b>{p.name}</b><small>{p.days}×/week · about {toSession(p, p.sessions[0], level).min} min · {p.level}</small><em>{p.blurb}</em></span>
            </button>
          ))}
          {!allPlans && PLANS.length > 2 && <button className="btn-soft show-more" onClick={() => setAllPlans(true)}>Show {PLANS.length - 2} more plans <span aria-hidden="true">⌄</span></button>}
          {browse && <button className="link-btn center" onClick={() => setBrowse(false)}>Keep my current plan</button>}
        </div>
      )}

      {favs.length > 0 && (
        <>
          <h2 className="group-title">Favourites</h2>
          <div className="card ex-list">
            {favs.map((id) => exerciseById[id]).filter(Boolean).map((ex) => <ExRow key={ex.id} ex={ex} level={level} tweaks={tweaks} profile={profile} kg={kgFor(ex)} onOpen={() => setOpen(ex)} fav />)}
          </div>
        </>
      )}

      <h2 className="group-title">Exercises</h2>
      <label className="ex-search">
        <span aria-hidden="true">🔍</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search exercises…" aria-label="Search exercises" autoComplete="off" />
        {q && <button onClick={() => setQ('')} aria-label="Clear search">✕</button>}
      </label>
      <div className="chips" role="tablist">
        {[...GROUPS, ...(customs.length ? [{ id: 'mine', label: 'Mine' }] : [])].map((g) => <button key={g.id} role="tab" aria-selected={group === g.id} className={`chip ${group === g.id ? 'on' : ''}`} onClick={() => setGroup(g.id)}>{g.label}</button>)}
      </div>
      <div className="card ex-list">
        {mine.map((c) => (
          <button className="ex-row" key={c.id} onClick={() => setCustom(c)}>
            <span className="ex-emoji">{c.emoji}</span>
            <span className="ex-main"><b>{c.name}</b><small>My exercise{inRoutine(c.id) ? ' · in my routine' : ''}</small></span>
            <span className="ex-dose">Edit</span>
          </button>
        ))}
        {(short ? list.slice(0, 6) : list).map((ex) => <ExRow key={ex.id} ex={ex} level={level} tweaks={tweaks} profile={profile} kg={kgFor(ex)} onOpen={() => setOpen(ex)} fav={favs.includes(ex.id)} />)}
        {list.length + mine.length === 0 && <p className="ex-none">Nothing matches “{q}”. You can add it as your own exercise.</p>}
      </div>
      {short && <button className="btn-soft show-more" onClick={() => setAllEx(true)}>Show all {list.length} exercises <span aria-hidden="true">⌄</span></button>}
      <button className="btn-soft create-ex" onClick={() => setCustom(q.trim() && list.length + mine.length === 0 ? { name: q.trim(), emoji: '✅', kind: 'reps', weighted: false, met: 3.8 } : 'new')}>＋ Create my own exercise</button>
      <p className="fine">These are general guides for healthy adults. Stop if anything hurts (beyond normal muscle effort), and check with a doctor first if you’re pregnant, injured or managing a health condition.</p>

      {open && (
        <ExerciseSheet key={open.id} ex={open} level={level} tweak={tweaks[open.id]} onTweak={(patch) => setTweak(open.id, patch)} profile={profile} kg={kgFor(open)} fav={favs.includes(open.id)}
          onFav={() => toggleFav(open.id)} onKg={(v) => setLift(open.id, v)} onLog={() => { log([open]); setOpen(null) }} onClose={() => setOpen(null)}
          inRoutine={inRoutine(open.id)} onRoutine={() => addRoutine(routineFromExercise(open, level, kgFor(open), tweaks))}
          onDo={() => { setDoing(open); setOpen(null) }} />
      )}
      {doing && (() => { const g = guide(doing); return <SetPlayer key={'d' + doing.id} it={g.it} how={g.how} onClose={() => setDoing(null)} onDone={() => { log([doing]); setDoing(null) }} /> })()}
      {run?.open && runList[runAt] && (() => {
        const ex = runList[runAt], g = guide(ex)
        return <SetPlayer key={`r${viewIdx}-${runAt}`} it={g.it} how={g.how} step={{ n: runAt + 1, of: runList.length, next: runList[runAt + 1]?.name }}
          onClose={() => setRun({ ...run, at: runAt, open: false })} onDone={stepOn} onSkip={stepOn} />
      })()}
      {picking && session && <PickSheet session={session} level={level} tweaks={tweaks} onToggle={toggleInSession} onClose={() => setPicking(false)} />}
      {custom && (
        <CustomSheet initial={custom === 'new' ? null : custom} key={custom === 'new' ? 'new' : custom.id ?? custom.name} weight={profile.weight}
          inRoutine={custom !== 'new' && custom.id ? inRoutine(custom.id) : false}
          existing={customs} notify={props.notify} onOpen={(c) => setCustom(c)}
          onSave={saveCustom} onAddRoutine={(c) => addRoutine(routineFromCustom(c), true)}
          onLog={(c) => { const w = { id: crypto.randomUUID?.() ?? String(Math.random()), ...routineWorkout(routineFromCustom(c)), rid: undefined }; setDay(today, { workouts: [...(dayLog.workouts ?? []), w] }); celebrate(`${c.name} logged, +${fmt(workoutKcal(w, profile.weight))} kcal`) }}
          onDelete={(id) => updateProfile({ customEx: customs.filter((x) => x.id !== id), routine: routine.filter((it) => it.ex !== id) })}
          onClose={() => setCustom(null)} />
      )}
    </>
  )
}

// Pick library exercises for a session: tap to add, tap again to take out
function PickSheet({ session, level, tweaks, onToggle, onClose }) {
  const drag = useSheetDrag(onClose)
  useEscape(onClose)
  const [q, setQ] = useState('')
  const [g, setG] = useState('all')
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const list = EXERCISES.filter((ex) => ex.levels && (g === 'all' || ex.group === g) && words.every((w) => exerciseWords(ex).includes(w)))
  return createPortal(
    <div className="sheet-wrap" onClick={onClose}>
      <div className="sheet pick-sheet" style={drag.style} onClick={(e) => e.stopPropagation()} role="dialog" aria-label={`Add exercises to ${session.name}`}>
        <div className="grabber-zone" {...drag.handle}><div className="grabber" /></div>
        <div className="sheet-head">
          <div><p className="muted">{session.items.length} exercise{session.items.length === 1 ? '' : 's'}</p><h2>Add to {session.name}</h2></div>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><IconClose /></button>
        </div>
        <label className="ex-search">
          <span aria-hidden="true">🔍</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search exercises…" aria-label="Search exercises" autoComplete="off" />
          {q && <button onClick={() => setQ('')} aria-label="Clear search">✕</button>}
        </label>
        <div className="chips" role="tablist">
          {GROUPS.map((x) => <button key={x.id} role="tab" aria-selected={g === x.id} className={`chip ${g === x.id ? 'on' : ''}`} onClick={() => setG(x.id)}>{x.label}</button>)}
        </div>
        <div className="card ex-list">
          {list.map((ex) => {
            const on = session.items.includes(ex.id), L = doseFor(ex, level, tweaks)
            return (
              <button key={ex.id} className={`ex-row pick-row ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => onToggle(ex.id)}>
                <span className="ex-emoji">{ex.emoji}</span>
                <span className="ex-main"><b>{ex.name}</b><small>{L.sets} × {L.reps} · {ex.equipment}</small></span>
                <span className="pick-mark" aria-hidden="true">{on ? '✓' : '＋'}</span>
              </button>
            )
          })}
          {!list.length && <p className="ex-none">Nothing matches “{q}”.</p>}
        </div>
        <button className="btn-primary pick-done" onClick={onClose}>Done</button>
      </div>
    </div>,
    document.body,
  )
}

function ExRow({ ex, level, tweaks, profile, kg, onOpen, fav }) {
  const L = doseFor(ex, level, tweaks), w = weightRange(ex, profile.sex, levelFor(ex, level, tweaks))
  return (
    <button className="ex-row" onClick={onOpen}>
      <span className="ex-emoji">{ex.emoji}</span>
      <span className="ex-main"><b>{ex.name}{fav ? ' ★' : ''}</b><small>{L.variant}</small></span>
      <span className="ex-dose">{L.sets} × {L.reps}{w ? <small>{kg} kg</small> : null}</span>
    </button>
  )
}

function ExerciseSheet({ ex, level, tweak, onTweak, profile, kg, fav, onFav, onKg, onLog, onClose, inRoutine, onRoutine, onDo }) {
  const drag = useSheetDrag(onClose)
  useEscape(onClose)
  const mine = tweak ? { [ex.id]: tweak } : null
  const lv = levelFor(ex, level, mine)
  const L = doseFor(ex, level, mine)
  const w = weightRange(ex, profile.sex, lv)
  const order = LEVELS.map((l) => l.id)
  const easier = order[order.indexOf(lv) - 1], harder = order[order.indexOf(lv) + 1]
  const kcal = workoutKcal(toWorkout(ex, level, kg, mine), profile.weight)
  // reps are typed freely ("10", "8–12"); an empty box falls back to the recommended reps
  const [reps, setReps] = useState(L.reps)
  const useLevel = (l) => { onTweak({ level: l, sets: null, reps: null }); setReps(ex.levels[l].reps) }
  return createPortal(
    <div className="sheet-wrap" onClick={onClose}>
      <div className="sheet ex-sheet" style={drag.style} onClick={(e) => e.stopPropagation()} role="dialog" aria-label={ex.name}>
        <div className="grabber-zone" {...drag.handle}><div className="grabber" /></div>
        <div className="sheet-head">
          <div>
            <p className="muted">{ex.muscles}</p>
            <h2>{ex.emoji} {ex.name}</h2>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><IconClose /></button>
        </div>

        <div className="ex-move">
          {hasMove(ex.id) && <Move id={ex.id} label={`How a ${ex.name.toLowerCase()} moves`} />}
          <WatchHow name={ex.name} />
        </div>
        {ex.why && <p className="ex-why"><b>How it helps.</b> {ex.why}</p>}

        <div className="ex-dosecard">
          <div><span>Your version{tweak ? ' (changed by you)' : ''}</span><b>{L.variant}</b></div>
          <div className="ex-grid">
            <div><span>Sets</span>
              <div className="dose-step">
                <button className="pm minus" disabled={L.sets <= 1} onClick={() => onTweak({ sets: Math.max(1, L.sets - 1) })} aria-label="One set fewer" />
                <b aria-live="polite">{L.sets}</b>
                <button className="pm plus" disabled={L.sets >= 8} onClick={() => onTweak({ sets: Math.min(8, L.sets + 1) })} aria-label="One set more" />
              </div>
            </div>
            <label><span>Reps</span><input className="dose-reps" value={reps} aria-label={`Reps for ${ex.name}`} onChange={(e) => { setReps(e.target.value); onTweak({ reps: e.target.value.trim() || null }) }} /></label>
            <div><span>Rest</span><b>{L.rest}</b></div>
          </div>
          <p className="fine">Equipment: {ex.equipment}</p>
          {tweak && <button className="link-btn" onClick={() => { onTweak(null); setReps(ex.levels[level].reps) }}>Back to the recommended version</button>}
        </div>

        {w && (
          <div className="ex-weight">
            <div className="ew-top">
              <div><span>Starting weight</span><b>{range(w)}{WEIGHT_WORDS[weightKind({ ex: ex.id })].tail}</b></div>
              <label className="ew-mine">
                <span>I use</span>
                <input inputMode="decimal" aria-label={`My weight for ${ex.name}`} value={kg} onChange={(e) => onKg(e.target.value.replace(/[^\d.]/g, ''))} />
                <span>{kgUnit({ ex: ex.id })}</span>
              </label>
            </div>
            <p className="fine"><b>{kgHint({ ex: ex.id }, kg)}</b> Pick a weight where the last 2 reps feel hard but your form stays clean. When you can do the top of the rep range for every set, go up by 1–2 kg next time.</p>
          </div>
        )}

        <h3 className="ex-h">How to do it</h3>
        <ol className="ex-steps">{ex.steps.map((s) => <li key={s}>{s}</li>)}</ol>

        <h3 className="ex-h">Posture check</h3>
        <ul className="ex-cues good">{ex.cues.map((s) => <li key={s}>{s}</li>)}</ul>

        <h3 className="ex-h">Avoid</h3>
        <ul className="ex-cues bad">{ex.mistakes.map((s) => <li key={s}>{s}</li>)}</ul>

        <p className="ex-breath">🫁 {ex.breathing}</p>
        {ex.caution && <p className="ex-caution">⚠️ {ex.caution}</p>}

        <div className="ex-levels">
          {easier && <p><span>Easier</span>{ex.levels[easier].variant} <button className="use-lv" onClick={() => useLevel(easier)}>Use this</button></p>}
          {harder && <p><span>Harder</span>{ex.levels[harder].variant} <button className="use-lv" onClick={() => useLevel(harder)}>Use this</button></p>}
        </div>

        {onDo && <button className="btn-soft ex-routine ex-do" onClick={onDo}>▶ Do it now, {ex.log.sec ? 'with a timer' : 'set by set'}</button>}
        <button className="btn-soft ex-routine" disabled={inRoutine} onClick={onRoutine}>{inRoutine ? '✓ In my routine' : '＋ Add to my routine'}</button>
        <div className="ex-actions">
          <button className={`btn-ghost ${fav ? 'on' : ''}`} onClick={onFav} aria-pressed={fav}>{fav ? '★ Favourite' : '☆ Favourite'}</button>
          <button className="btn-primary" onClick={onLog}>Log it · +{fmt(kcal)} kcal</button>
        </div>
      </div>
    </div>
  , document.body
  )
}
