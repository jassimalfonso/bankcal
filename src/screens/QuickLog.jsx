// Two quick logs from the + button: this morning's weight and last night's sleep.
// Both open ready to save: the weight starts at your last one (nudge it or type), and the sleep
// starts at your usual times (tap how long you slept, or set the times).
import { createPortal } from 'react-dom'
import { useState } from 'react'
import { DEFAULT_BED, DEFAULT_WAKE, SLEEP_TARGET, fmtSleep, sleepHours } from '../calc'
import { IconClose } from '../icons'
import { useEscape, useSheetDrag } from '../motion'
import { useRepeat } from '../Hold'

const r1 = (n) => Math.round(n * 10) / 10
const r2 = (n) => Math.round(n * 100) / 100
const show = (n) => r2(n).toFixed(2).replace(/0$/, '') // 97.15, 97.1, 97.0

export function QuickWeight({ profile, dayLog, onSave, onClose }) {
  const drag = useSheetDrag(onClose)
  useEscape(onClose)
  const last = +dayLog.weight || +profile.weight || 70
  const [v, setV] = useState(show(last))
  const kg = parseFloat(v)
  const ok = kg >= 25 && kg <= 350
  const nudge = (d) => setV((x) => show(Math.max(25, Math.min(350, (parseFloat(x) || last) + d))))
  const less = useRepeat(() => nudge(-0.1), false)
  const more = useRepeat(() => nudge(0.1), false)
  const diff = ok ? r2(kg - last) : 0
  return createPortal(
    <div className="sheet-wrap" onClick={onClose}>
      <form className="sheet quick-log" style={drag.style} onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); if (ok) onSave(r2(kg)) }} role="dialog" aria-label="Log your weight">
        <div className="grabber-zone" {...drag.handle}><div className="grabber" /></div>
        <div className="sheet-head">
          <div><p className="muted">{+dayLog.weight > 0 ? 'Change today’s weight' : 'This morning’s weight'}</p><h2>⚖️ Weigh-in</h2></div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><IconClose /></button>
        </div>
        <div className="ql-dial">
          <button type="button" className="holdable pm minus" {...less} aria-label="0.1 kg less" />
          <label><input inputMode="decimal" value={v} onFocus={(e) => e.target.select()} onChange={(e) => setV(e.target.value.replace(',', '.').replace(/[^\d.]/g, '').replace(/(\.\d\d).+/, '$1').slice(0, 6))} aria-label="Weight in kg" /><span>kg</span></label>
          <button type="button" className="holdable pm plus" {...more} aria-label="0.1 kg more" />
        </div>
        <p className="ql-note">{!ok ? 'Type your weight in kg.' : diff === 0 ? `Starts at your last weigh-in (${show(last)} kg). Tap − or +, or type it exactly, e.g. 97.15.` : `${diff > 0 ? '+' : '−'}${show(Math.abs(diff))} kg from your last weigh-in.`}</p>
        <button className="btn-primary" disabled={!ok}>Save</button>
        <p className="fine center">Best after waking, after the bathroom and before eating.</p>
      </form>
    </div>
  , document.body)
}

const toMin = (hm) => { const [h, m] = hm.split(':').map(Number); return h * 60 + m }
const toHM = (min) => { const m = ((Math.round(min) % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}` }
const HOURS = [5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9]

export function QuickSleep({ profile, dayLog, onSave, onClose }) {
  const drag = useSheetDrag(onClose)
  useEscape(onClose)
  const usualWake = profile.wakeTime ?? DEFAULT_WAKE
  const [bed, setBed] = useState(dayLog.sleep?.bed ?? profile.bedTime ?? DEFAULT_BED)
  const [wake, setWake] = useState(dayLog.sleep?.wake ?? usualWake)
  const hrs = sleepHours({ bed, wake })
  const odd = hrs != null && hrs > 14
  return createPortal(
    <div className="sheet-wrap" onClick={onClose}>
      <form className="sheet quick-log" style={drag.style} onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); if (hrs != null && !odd) onSave({ bed, wake }) }} role="dialog" aria-label="Log last night’s sleep">
        <div className="grabber-zone" {...drag.handle}><div className="grabber" /></div>
        <div className="sheet-head">
          <div><p className="muted">Last night</p><h2>😴 Sleep</h2></div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><IconClose /></button>
        </div>
        <p className="ql-big">{odd ? '—' : fmtSleep(hrs)}</p>
        <p className="ql-note">{odd ? 'That looks long. Check the times.' : hrs >= SLEEP_TARGET ? 'Well rested 😴' : 'A shorter night. Go gently on yourself today.'}</p>
        <div className="ql-hours" role="group" aria-label="How long you slept">
          {HOURS.map((h) => <button type="button" key={h} className={`chip ${hrs != null && Math.abs(hrs - h) < 0.01 ? 'on' : ''}`} aria-pressed={hrs != null && Math.abs(hrs - h) < 0.01} onClick={() => setBed(toHM(toMin(wake) - h * 60))}>{String(h).replace('.5', '½')} h</button>)}
        </div>
        <div className="ds-row ql-times">
          <label><span>Went to bed</span><input type="time" value={bed} onChange={(e) => e.target.value && setBed(e.target.value)} /></label>
          <label><span>Woke up</span><input type="time" value={wake} onChange={(e) => e.target.value && setWake(e.target.value)} /></label>
        </div>
        <button className="btn-primary" disabled={hrs == null || odd}>Save</button>
        <p className="fine center">Tap how long you slept, or set the times. It counts back from when you woke up.</p>
      </form>
    </div>
  , document.body)
}
