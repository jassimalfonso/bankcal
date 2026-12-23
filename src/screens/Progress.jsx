import { useState } from 'react'
import { WINS, recentWins } from '../habits'
import { goalForecast, dayKey, fmt, maintainStatus, plan, prettyDate, startOf, weightTrend } from '../calc'

const DAY = 86400000
const toDate = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d) }

// Weight trend from daily weigh-ins, target line, and an estimated finish date.
export default function Progress({ profile, goSetup, updateProfile }) {
  const [at, setAt] = useState(null) // the weigh-in being looked at (tap or drag the chart)
  const [editStart, setEditStart] = useState(false)
  const [range, setRange] = useState('all') // how far back the chart looks: 30 or 90 days, or everything
  const all = weightTrend(Object.entries(profile.days ?? {})
    .filter(([, d]) => +d?.weight > 0)
    .map(([k, d]) => ({ k, t: toDate(k).getTime(), w: +d.weight }))
    .sort((a, b) => a.t - b.t))
  const span = all.length ? (all[all.length - 1].t - all[0].t) / DAY : 0
  const pts = (range === 'all' ? all : all.filter((p) => p.t >= all[all.length - 1].t - +range * DAY)).slice(-180)
  const target = +profile.targetWeight || null
  const pl = plan(profile, profile.weight)

  if (pts.length === 0) {
    return (
      <div className="card progress">
        <p className="eta">Log your weight on the Today screen (best in the morning) to see your trend here.</p>
      </div>
    )
  }

  // simple linear trend over the last 28 days
  const recent = pts.filter((p) => p.t >= pts[pts.length - 1].t - 28 * DAY)
  let slope = null // kg per day
  let fit = null   // the straight line through those weigh-ins: your direction, ignoring day-to-day noise
  if (recent.length >= 2 && recent[recent.length - 1].t - recent[0].t >= 6 * DAY) {
    const n = recent.length, mt = recent.reduce((a, p) => a + p.t, 0) / n, mw = recent.reduce((a, p) => a + p.w, 0) / n
    const num = recent.reduce((a, p) => a + (p.t - mt) * (p.w - mw), 0), den = recent.reduce((a, p) => a + (p.t - mt) ** 2, 0)
    slope = den ? (num / den) * DAY : null
    if (den) fit = { from: recent[0].t, at: (t) => mw + (num / den) * (t - mt), days: (recent[recent.length - 1].t - recent[0].t) / DAY }
  }
  const last = pts[pts.length - 1]
  const first = pts[0]
  const change = last.w - first.w
  let etaText = null
  if (target && last.w > target) {
    // one goal date for the whole app: your own trend once there are two weeks of weigh-ins,
    // and before that what your budget gives (the first days are mostly water, far too fast)
    const early = !(fit?.days >= 14) ? goalForecast({ ...profile, weight: last.w }) : null
    if (early && !early.never) {
      etaText = <>On your budget you’ll reach <b>{target} kg</b> around <b>{prettyDate(early.date)}</b>. After two weeks of weigh-ins this follows your own pace.</>
    } else if (slope != null && slope < -0.005) {
      const days = Math.ceil((last.w - target) / -slope)
      const d = new Date(last.t + days * DAY)
      etaText = <>At your current pace ({(slope * 7).toFixed(2)} kg/week) you’ll reach <b>{target} kg</b> around <b>{d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</b>.</>
    } else if (pl && profile.endDate) {
      etaText = <>Your plan aims for <b>{target} kg</b> by <b>{prettyDate(profile.endDate)}</b>. Keep logging your weight; a pace estimate appears after a week of weigh-ins.</>
    } else {
      etaText = <>Keep logging your weight; a pace estimate appears after a week of weigh-ins.</>
    }
  } else if (target && last.w <= target) {
    etaText = <><b>🎉 You’ve reached your target.</b> Your budget now keeps you here. Tap <b>Switch to maintain</b> in Settings to lock it in.</>
  }
  const ms = maintainStatus(profile)
  if (ms) etaText = ms.status === 'in'
    ? <>Maintaining <b>{ms.keep} kg</b>. Staying within {ms.low.toFixed(1)}–{ms.high.toFixed(1)} kg counts as on track.</>
    : <>You’re <b>{Math.abs(ms.diff)} kg {ms.diff > 0 ? 'above' : 'below'}</b> the {ms.keep} kg you’re keeping. See Settings for a gentle reset.</>

  // chart scales
  const W = 320, H = 170, pad = 10, padL = 30 // room on the left so the kg labels never sit on the line
  const weekly = profile.weighFreq === 'weekly'
  // Where the current pace leads over the next two weeks, drawn as a dashed continuation
  // The trend line carries on two weeks past today: where this direction leads
  const proj = fit && pts.length > 2 ? { t: last.t + 14 * DAY, w: fit.at(last.t + 14 * DAY) } : null
  // The scale follows your own weigh-ins so the trend is easy to read. The goal joins the scale
  // only when it is close; otherwise it is named in a tag at the edge it lies beyond.
  const vals = pts.map((p) => p.w).concat(proj ? [proj.w, fit.at(Math.max(fit.from, pts[0].t))] : [])
  let min = Math.min(...vals), max = Math.max(...vals)
  const goalNear = target != null && target >= min - 1.5 && target <= max + 1.5
  if (goalNear) { min = Math.min(min, target); max = Math.max(max, target) }
  const step = max - min > 6 ? 2 : max - min > 2.5 ? 1 : 0.5
  const lo = Math.floor((min - step * 0.35) / step) * step, hi = Math.ceil((max + step * 0.35) / step) * step
  const ticks = []
  for (let v = lo + step; v < hi - 1e-6; v += step) ticks.push(Math.round(v * 10) / 10)
  const t0 = pts[0].t, t1 = proj ? proj.t : Math.max(last.t, t0 + DAY)
  const x = (t) => padL + ((t - t0) / (t1 - t0)) * (W - padL - pad)
  const y = (w) => pad + ((hi - w) / (hi - lo)) * (H - 2 * pad)
  // weekly weigh-ins: each point is already a "week", so the line joins the weigh-ins themselves
  // the line joins your actual weigh-ins, point to point, so it always passes through the dots
  const xy = pts.map((p) => [x(p.t), y(p.w)])
  const line = xy.map(([px, py], i) => `${i ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`).join(' ')
  const tA = fit ? Math.max(fit.from, t0) : 0
  const area = xy.length > 1 ? `${line} L${xy[xy.length - 1][0].toFixed(1)} ${H} L${xy[0][0].toFixed(1)} ${H} Z` : ''
  const pct = (v, of) => `${(v / of) * 100}%`
  const short = (k) => toDate(k).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  const cur = pts[at ?? pts.length - 1]
  const pickAt = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const px = ((e.clientX - r.left) / r.width) * W
    let best = 0
    pts.forEach((p, i) => { if (Math.abs(x(p.t) - px) < Math.abs(x(pts[best].t) - px)) best = i })
    setAt(best)
  }
  const start = startOf(profile)
  const journey = start && target && start.w > target ? Math.min(1, Math.max(0, (start.w - last.w) / (start.w - target))) : null
  const lost = start ? Math.round((start.w - last.w) * 10) / 10 : null

  return (
    <div className="card progress">
      {/* start → now → goal */}
      {start && (
        <div className="journey">
          <div className="jr-row">
            <button className="jr-pt" onClick={() => setEditStart(true)} aria-label="Change starting weight"><small>Start</small><b>{start.w}</b><i>edit</i></button>
            <div className="jr-pt now"><small>Now</small><b>{last.w}</b></div>
            {target ? <div className="jr-pt"><small>Goal</small><b>{target}</b></div> : <button className="jr-pt" onClick={goSetup}><small>Goal</small><b>—</b><i>set</i></button>}
          </div>
          {journey != null && <div className="jr-bar"><span style={{ width: `${journey * 100}%` }} /></div>}
          <p className="jr-line">{lost > 0 ? <><b>{lost.toFixed(1)} kg down</b> since you started{start.k ? ` (${toDate(start.k).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })})` : ''}{journey != null ? `, ${Math.round(journey * 100)}% of the way` : ''}.</> : lost < 0 ? <>{Math.abs(lost).toFixed(1)} kg above your start. Trends matter more than any one day.</> : 'Right where you started. Every journey begins here.'}</p>
          {editStart && (
            <form className="jr-edit" onSubmit={(e) => { e.preventDefault(); const v = parseFloat(e.target.w.value); const d = e.target.d.value; if (v >= 25 && v <= 350) { updateProfile({ startWeight: Math.round(v * 10) / 10, startWeightDate: d || null }); setEditStart(false) } }}>
              <input name="w" inputMode="decimal" defaultValue={start.w} aria-label="Starting weight in kg" /> <span>kg on</span>
              <input name="d" type="date" defaultValue={start.k ?? ''} max={dayKey()} aria-label="Start date" />
              <button className="btn-primary">Save</button>
              <button type="button" className="link-btn" onClick={() => setEditStart(false)}>Cancel</button>
            </form>
          )}
        </div>
      )}
      {etaText && <p className="eta">{etaText}</p>}
      <div className="progress-top">
        <b>{cur.w} kg</b>
        <span>{at == null
          ? (pts.length > 1 ? `${change <= 0 ? '−' : '+'}${Math.abs(change).toFixed(1)} kg since ${toDate(first.k).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}` : 'First weigh-in')
          : <>{toDate(cur.k).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}{at > 0 ? (Math.abs(cur.w - pts[at - 1].w) < 0.05 ? ' · same as before' : ` · ${cur.w - pts[at - 1].w < 0 ? '−' : '+'}${Math.abs(cur.w - pts[at - 1].w).toFixed(1)} from before`) : ''}</>}</span>
      </div>
      {span > 35 && (
        <div className="wrange" role="radiogroup" aria-label="How far back">
          {[['30', '30 days'], ['90', '90 days'], ['all', 'All']].filter(([k]) => k === 'all' || span > +k).map(([k, label]) => <button key={k} role="radio" aria-checked={range === k} className={range === k ? 'on' : ''} onClick={() => { setRange(k); setAt(null) }}>{label}</button>)}
        </div>
      )}
      <div className="wchart">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={`Weight trend from ${short(first.k)} to ${short(last.k)}. Tap or drag to see each weigh-in.`} className="tap-chart"
          onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); pickAt(e) }} onPointerMove={(e) => { if (e.buttons) pickAt(e) }}>
          <defs><linearGradient id="wfill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--accent)" stopOpacity="0.26" /><stop offset="1" stopColor="var(--accent)" stopOpacity="0" /></linearGradient></defs>
          {ticks.map((v) => <line key={v} x1={0} x2={W} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeWidth="1" vectorEffect="non-scaling-stroke" />)}
          {area && <path d={area} fill="url(#wfill)" />}
          {proj && <line x1={x(tA)} x2={x(proj.t)} y1={y(fit.at(tA))} y2={y(proj.w)} stroke="var(--ink)" strokeOpacity="0.45" strokeWidth="2.5" strokeDasharray="7 6" strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
          {goalNear && <line x1={0} x2={W} y1={y(target)} y2={y(target)} stroke="var(--pos)" strokeDasharray="5 5" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />}
          {at != null && <line x1={x(cur.t)} x2={x(cur.t)} y1={0} y2={H} stroke="var(--muted)" strokeWidth="1" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />}
          {pts.length > 1 && <path d={line} fill="none" stroke="var(--accent)" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
        </svg>
        {ticks.map((v) => <span key={v} className="wtick" style={{ top: pct(y(v), H) }} aria-hidden="true">{v}</span>)}
        {goalNear && <span className="wgoal" style={{ top: pct(y(target), H) }} aria-hidden="true">Goal {target}</span>}
        {target != null && !goalNear && <span className={`wgoal far ${target < min ? 'down' : 'up'}`}>{target < min ? '↓' : '↑'} Goal {target} kg · {Math.abs(last.w - target).toFixed(1)} to go</span>}
        {proj && <i className="wdot proj" style={{ left: pct(x(proj.t), W), top: pct(y(proj.w), H) }} />}
        {proj && at == null && <span className={`wproj ${y(proj.w) < 40 ? 'below' : ''}`} style={{ left: pct(x(proj.t), W), top: pct(y(proj.w), H) }}>≈ {proj.w.toFixed(1)} kg</span>}
        {pts.map((p, i) => <i key={p.k} className={`wdot solid ${i === at || (at == null && i === pts.length - 1) ? 'on' : ''}`} style={{ left: pct(x(p.t), W), top: pct(y(p.w), H) }} />)}
        {at != null && <span className={`wtip ${x(cur.t) < W * 0.2 ? 'left' : x(cur.t) > W * 0.8 ? 'right' : ''} ${y(cur.w) < 44 ? 'below' : ''}`} style={{ left: pct(x(cur.t), W), top: pct(y(cur.w), H) }}>{cur.w} kg · {short(cur.k)}</span>}
        <span className="wx a" aria-hidden="true">{short(first.k)}</span>
        {pts.length > 1 && <span className="wx now" style={{ left: pct(x(last.t), W) }} aria-hidden="true">{short(last.k)}</span>}
        {proj && <span className="wx b" aria-hidden="true">{new Date(proj.t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>}
      </div>
      <details className="how"><summary>How to read this chart</summary>
      <ul className="wkey" aria-label="How to read the chart">
        <li><i className="k-line" aria-hidden="true" /><span><b>Your weigh-ins.</b> Each dot is one {weekly ? 'weekly ' : ''}weigh-in. Tap or drag to read any of them.</span></li>
        {proj && <li><i className="k-dash" aria-hidden="true" /><span><b>Your direction.</b> A straight line through your weigh-ins, so one high or low day doesn’t matter. It carries on to show about where you’d be in two weeks: <b>≈ {proj.w.toFixed(1)} kg</b>.</span></li>}
      </ul>
      </details>
      {!proj && <p className="fine trend-note">{weekly ? 'Weigh in on the same day and time each week for a fair comparison.' : 'Keep weighing in. After about a week, a dashed line shows your direction. Daily ups and downs of 1–2 kg are just water and salt.'}</p>}
      {(() => {
        const wins = recentWins(profile, dayKey(), 30)
        if (!wins.length) return null
        const count = wins.reduce((a, w) => ({ ...a, [w.id]: (a[w.id] ?? 0) + 1 }), {})
        return (
          <div className="wins-row">
            <b>Wins beyond the scale · 30 days</b>
            <div>{Object.entries(count).sort((a, b) => b[1] - a[1]).map(([id, n]) => { const w = WINS.find((x) => x.id === id); return w && <span key={id} className="chip">{w.e} {w.label}{n > 1 ? ` ×${n}` : ''}</span> })}</div>
          </div>
        )
      })()}
      {!target && <button className="link-btn" onClick={goSetup}>Set a target weight</button>}
    </div>
  )
}
