import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { firstTime } from '../keyboard'
import { play } from '../sound'
import ShareSheet from './ShareSheet'
import Character from '../Character'
import { IconClose } from '../icons'
import { useEscape, useSheetDrag } from '../motion'

// Cheers come only from something your partner really did, so every one means something.
// Each is { e: sticker, t: the words they get, why: what you noticed (shown to you only) }.
function noticed(s, info, team) {
  const out = []
  const n = s.name
  if (s.vacation) out.push({ e: '🏖️', t: 'Enjoy your vacation! You deserve every bite', why: `${n} is on vacation` })
  if (info.fresh && s.habitsTotal > 0 && s.habitsDone >= s.habitsTotal) out.push({ e: '✅', t: `All ${s.habitsTotal} habits done today. Wow!`, why: `${n} ticked every habit today` })
  if (info.fresh && s.moved) out.push({ e: '💪', t: 'Saw you moved today. Love it!', why: `${n} logged a workout or steps today` })
  if (s.kgChange != null && s.kgChange <= -0.5) out.push({ e: '📉', t: `${Math.abs(s.kgChange).toFixed(1)} kg down. So proud of you`, why: `${n} is ${Math.abs(s.kgChange).toFixed(1)} kg down so far` })
  if (s.streak >= 3) out.push({ e: '🔥', t: `${s.streak} days in a row on budget! Unstoppable`, why: `${n} is on a ${s.streak}-day streak` })
  if (s.weekLogged >= 3 && s.weekWithin >= s.weekLogged - 1) out.push({ e: '🎯', t: `${s.weekWithin} of ${s.weekLogged} days on budget this week. What a week!`, why: `${s.weekWithin} of ${s.weekLogged} logged days on budget` })
  if (s.weekWorkouts >= 3) out.push({ e: '🏋️', t: `${s.weekWorkouts} workouts this week. Strong!`, why: `${s.weekWorkouts} workouts in the last 7 days` })
  if (info.fresh && s.habitsTotal > 0 && s.habitsDone > 0 && s.habitsDone < s.habitsTotal) out.push({ e: '🌱', t: `${s.habitsDone} habit${s.habitsDone > 1 ? 's' : ''} ticked already. Nice start!`, why: `${s.habitsDone} of ${s.habitsTotal} habits ticked so far` })
  if (s.goalPct >= 25) { const m = s.goalPct >= 75 ? 75 : s.goalPct >= 50 ? 50 : 25; out.push({ e: '🏁', t: `Past ${m}% of the way to your goal!`, why: `${n} is ${s.goalPct}% of the way to the goal` }) }
  if (team?.done) out.push({ e: '🎉', t: 'We hit our week goal together!', why: 'Your shared habit goal is done this week' })
  else if (team && team.target - team.ticks <= 4) out.push({ e: '🤝', t: `Only ${team.target - team.ticks} ticks left for our week goal!`, why: `${team.target - team.ticks} habit ticks to your shared goal` })
  if ((s.weekTicks ?? 0) >= 10) out.push({ e: '🦸', t: `${s.weekTicks} habit ticks this week. You’re carrying the team!`, why: `${n} has ${s.weekTicks} habit ticks this week` })
  if (info.fresh && s.logged && !s.moved && out.length === 0) out.push({ e: '📝', t: 'Saw you logging today. Keep it up!', why: `${n} is logging today` })
  return out
}
// Half-sentences to finish in your own words
const STARTERS = [['❤️', 'Proud of you for '], ['👀', 'I noticed you '], ['🤗', 'Can’t wait to ']]
// Everyday notes, in groups. Order inside each group changes daily, not on every open.
const GROUPS = [
  ['sweet', '💛', 'Sweet', [
    ['❤️', 'Proud of you'], ['😘', 'Thinking of you'], ['🤗', 'Sending you a hug'], ['🙏', 'Praying for you'],
    ['😄', 'You make this fun'], ['🌱', 'Every day you show up matters'], ['💞', 'I love doing this with you'], ['🍀', 'Lucky to have you on my team'],
  ]],
  ['funny', '😄', 'Funny', [
    ['🥚', 'You’re egg-cellent'], ['🥑', 'Holy guacamole, look at you go'], ['🍉', 'You’re one in a melon'], ['🥬', 'Lettuce celebrate you'],
    ['🔥', 'You’re on fire (the good kind)'], ['🚓', 'Snack police says: well done'], ['🍩', 'Donut give up. You’re doing great'], ['🧀', 'You’re the best, no cheese-ing'],
  ]],
  ['together', '🤝', 'Together', [
    ['🚶', 'Walk with me later?'], ['💧', 'Drink some water!'], ['🍽️', 'What’s for dinner?'], ['🥗', 'Let’s eat well together today'],
    ['👟', 'Let’s hit our steps together'], ['😴', 'Early night tonight?'], ['💪', 'You’ve got this'], ['🎯', 'Small steps still count'],
  ]],
]
// Each card gets its own paper colour and a little tilt, like a pile of notes
const x_label = (g) => ({ sweet: '💛 Just because', funny: '😄 Made you smile', together: '🤝 For us both' })[g] || ''
const PAPERS = ['sun', 'mint', 'lilac', 'peach', 'sky', 'rose']
const TILTS = [-2.5, 2, -1.5, 2.5, -2, 1.5]
const STICKERS = ['💌', '👋', '😘', '🥳', '💪', '🔥', '🌟', '🤗', '🥚', '🥑']
const SEEN = (me, id) => `bankcal:note:${me}:${id}`

const ago = (t) => {
  const m = Math.round((Date.now() - t) / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} h ago`
  const d = new Date(t)
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + ', ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}
const cheerText = (c) => (!c.msg || c.msg === '👏' ? '👏 Cheer' : `${c.s ? c.s + ' ' : ''}${c.msg}`)
// How many cheers a record holds. Cheers sent before counting began count as one.
const countOf = (c) => (c ? c.count ?? (c.log?.length || 1) : 0)

// Today: how your partner is doing. Tap them for the full picture; cheer as often as you like.
export function PartnerCard({ partner, today, notify, profile, myTicks = 0, streakDays = 0 }) {
  const { partners, shares, cheer, me: myId, received = {} } = partner
  const [open, setOpen] = useState(null)
  const [justSent, setJustSent] = useState(null)
  const [replyTo, setReplyTo] = useState(false)
  const [together, setTogether] = useState(null) // partner id, for the shared picture
  const [shareNote, setShareNote] = useState(null) // { id, c }: a note you got, to share as a picture
  const [, bump] = useState(0)
  const list = partners.map((id) => [id, shares[id]]).filter(([, s]) => s)
  // A chime the first time a new cheer or note shows up (once each, not on every open)
  const newest = Math.max(0, ...partners.map((id) => { const c = received[id]; return c?.msg && Date.now() - c.at < 3 * 864e5 ? c.at : 0 }))
  useEffect(() => {
    if (!newest) return
    const k = `bankcal:note-chime:${myId}`
    let last = 0
    try { last = +localStorage.getItem(k) || 0 } catch { /* ignore */ }
    let seen = 0
    for (const id of partners) { try { seen = Math.max(seen, +localStorage.getItem(SEEN(myId, id)) || 0) } catch { /* ignore */ } }
    if (newest > last && newest > seen) { play('note'); try { localStorage.setItem(k, String(newest)) } catch { /* ignore */ } }
  }, [newest]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!list.length) return null
  // Shared weekly goal: each habit on 5 of 7 days, added up across everyone linked
  const habitsAll = (profile?.habits ?? []).length + list.reduce((a, [, s]) => a + (s.habitsTotal ?? 0), 0)
  const team = habitsAll > 0 ? { target: habitsAll * 5, ticks: myTicks + list.reduce((a, [, s]) => a + (s.weekTicks ?? 0), 0) } : null
  if (team) team.done = team.ticks >= team.target
  const send = async (id, name, msg = '👏', sticker = '') => {
    try {
      const r = await cheer(id, msg, sticker)
      setJustSent(id); setTimeout(() => setJustSent((x) => (x === id ? null : x)), 1800)
      const what = msg === '👏' ? 'Cheer' : `${sticker || '💌'} Note`
      // say where it landed: on their phone right now, or waiting for them in BankCal
      notify(r?.notified > 0 ? `${what} sent. ${name}’s phone just buzzed 📲` : r?.notified === 0 ? `${what} sent. ${name} will see it when they open BankCal.` : `${what} sent to ${name}`)
    } catch (e) {
      notify(e?.code === 'offline' ? 'You’re offline. Send it again when you’re connected.'
        : e?.code === 'permission-denied' ? `${name} hasn’t finished linking with you yet. Ask them to open BankCal, then try again.`
        : 'Couldn’t send that. Check your connection.')
    }
  }
  const today_ = (s) => {
    const fresh = s.day === today
    return { fresh, bits: [
      s.streak > 1 && `🔥 ${s.streak} days`,
      fresh && s.habitsTotal > 0 && `${s.habitsDone}/${s.habitsTotal} habits`,
      fresh && s.moved && 'moved today',
      fresh && s.logged && !s.moved && 'logging today',
    ].filter(Boolean) }
  }
  const sel = open && shares[open]
  // Their newest note you haven't read yet sits on the card like a sticky note
  const unread = (id) => {
    const c = received[id]
    if (!c || !c.msg || c.msg === '👏' || Date.now() - c.at > 3 * 864e5) return null
    let seen = 0
    try { seen = +localStorage.getItem(SEEN(myId, id)) || 0 } catch { /* ignore */ }
    return c.at > seen ? c : null
  }
  const markRead = (id, c) => { try { localStorage.setItem(SEEN(myId, id), String(c.at)) } catch { /* ignore */ } bump((n) => n + 1) }
  return (
    <section className="block">
      <h2 className="group-title">Together</h2>
      {team && <TeamGoal team={team} />}
      {list.map(([id, s]) => {
        const c = unread(id)
        return c && (
          <div key={'n' + id} className="sticky-note" role="status">
            <span className="sn-sticker" aria-hidden="true">{c.s || '💌'}</span>
            <p>{c.msg}</p>
            <small className="sn-from"><Character kind={c.kind || s.character} mood="happy" size={26} acc={c.acc ?? s.acc} />{s.name} · {ago(c.at)}</small>
            <div className="sn-acts">
              <button onClick={() => { send(id, s.name, 'Loved your note', '❤️'); markRead(id, c) }}>❤️ Love it</button>
              <button onClick={() => { markRead(id, c); setReplyTo(true); setOpen(id) }}>Reply</button>
              <button onClick={() => setShareNote({ id, c })} aria-label="Share this note as a picture">📤 Share</button>
              <button onClick={() => markRead(id, c)} aria-label="Mark as read">✓</button>
            </div>
          </div>
        )
      })}
      <div className="card partner-list">
        {list.map(([id, s]) => {
          const { fresh, bits } = today_(s)
          return (
            <div className={`partner theme-${s.theme}`} key={id}>
              <button className="p-open" onClick={() => setOpen(id)} aria-label={`See ${s.name}’s progress`}>
                <Character kind={s.character} mood={fresh ? 'happy' : 'calm'} size={46} acc={s.acc} />
                <span className="p-main">
                  <b>{s.name}</b>
                  <small>{bits.length ? bits.join(' · ') : fresh ? 'Starting the day' : 'Hasn’t opened BankCal yet today'}</small>
                </span>
                <span className="chev" aria-hidden="true">›</span>
              </button>
              <button className={`cheer ${justSent === id ? 'done' : ''}`} onClick={() => send(id, s.name)}>{justSent === id ? 'Sent ✓' : '👏 Cheer'}</button>
            </div>
          )
        })}
      </div>
      {together && shares[together] && (() => {
        const p = shares[together]
        const n = countOf(p.cheers?.[myId]) + countOf(received[together])
        return (
          <ShareSheet kind="together" title={`Share you and ${p.name}`} file="together.png" buddies={[profile?.character, p.character]} notify={notify} onClose={() => setTogether(null)}
            data={{ names: `${profile?.name}\n& ${p.name}`, team: team && { ticks: team.ticks, target: team.target }, stats: [
              (streakDays > 0 || p.streak > 0) && { emoji: '🔥', value: `${streakDays} + ${p.streak ?? 0}`, label: 'day streaks' },
              n > 0 && { emoji: '💌', value: String(n), label: 'cheers & notes' },
            ].filter(Boolean) }} />
        )
      })()}
      {shareNote && shares[shareNote.id] && (() => {
        const p = shares[shareNote.id]; const c = shareNote.c
        return (
          <ShareSheet kind="cheer" title="Share this note" file="note.png" buddies={[p.character, profile?.character]} notify={notify} onClose={() => setShareNote(null)}
            data={{ msg: c.msg, s: c.s, from: p.name, when: new Date(c.at).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }), title: 'Look what I got!', say: 'Better together!' }} />
        )
      })()}
      {sel && <PartnerSheet onShareNote={(c) => setShareNote({ id: open, c })} s={sel} sent={sel.cheers?.[myId]} got={received[open]} info={today_(sel)} team={team} myTicks={myTicks} me={profile?.name} reply={replyTo} onShare={() => setTogether(open)} onCheer={(msg, st) => send(open, sel.name, msg, st)} onClose={() => { setOpen(null); setReplyTo(false) }} />}
    </section>
  )
}

function TeamGoal({ team, split }) {
  return (
    <div className={`card team ${team.done ? 'done' : ''}`}>
      <div className="team-top"><span>This week together</span><b>{team.ticks} / {team.target} habit ticks</b></div>
      <div className="ws-bar"><i style={{ width: `${Math.max(3, Math.min(100, (team.ticks / team.target) * 100))}%` }} /></div>
      {split && <p className="team-split">{split}</p>}
      <p className="fine">{team.done ? 'You reached this week’s goal together. Well done, both of you! 🎉' : `${team.target - team.ticks} more to reach this week’s shared goal. Every tick from either of you counts.`}</p>
    </div>
  )
}

function PartnerSheet({ onShareNote, s, sent, got, info, team, myTicks, me, reply, onCheer, onShare, onClose }) {
  const [note, setNote] = useState('')
  const [sticker, setSticker] = useState('💌')
  const [pickSticker, setPickSticker] = useState(false)
  const [allLog, setAllLog] = useState(false)
  const [writing, setWriting] = useState(!!reply)
  const [sentKey, setSentKey] = useState(null) // the card that was just sent, for a moment of "Sent ✓"
  const [idx, setIdx] = useState(0) // which card of the deck is showing
  const deckRef = useRef(null)
  const boxRef = useRef(null)
  const [hint] = useState(() => firstTime('cheer-swipe'))
  const send = (t, e) => {
    if (sentKey) return
    setSentKey(t); onCheer(t, e)
    try { navigator.vibrate?.([8, 30, 8]) } catch { /* ignore */ }
    setTimeout(() => setSentKey(null), 1400)
  }
  const noteRef = useRef(null)
  const focusNote = (el) => { noteRef.current = el; if (el && reply && !el.dataset.done) { el.dataset.done = 1; setTimeout(() => { el.scrollIntoView({ block: 'center' }); el.focus() }, 350) } }
  // Open the note box with words already in it, cursor at the end
  const startNote = (text, st) => {
    setNote(text); if (st) setSticker(st); setWriting(true)
    setTimeout(() => { const el = noteRef.current; if (!el) return; el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.focus(); el.setSelectionRange(text.length, text.length) }, 60)
  }
  const drop = () => { if (!note.trim()) return; onCheer(note.trim(), sticker); setNote(''); setWriting(false) }
  const all = [
    ...(sent?.log ?? []).map((c) => ({ ...c, who: 'You' })),
    ...(got?.log ?? []).map((c) => ({ ...c, who: s.name })),
  ].sort((a, b) => a.at - b.at)
  // "Loved your note" becomes a ❤️ on the note it was for, instead of its own line
  const log = []
  for (const c of all) {
    if (c.msg === 'Loved your note') {
      const target = [...log].reverse().find((x) => x.who !== c.who && x.msg && x.msg !== '👏')
      if (target) { target.loved = true; continue }
    }
    log.push({ ...c })
  }
  log.reverse()
  const day0 = new Date().setHours(0, 0, 0, 0)
  const todayN = all.filter((c) => c.at >= day0).length
  // Only what they really did, and nothing you already sent in the last 3 days
  const recent = new Set((sent?.log ?? []).filter((c) => c.at > Date.now() - 3 * 864e5).map((c) => c.msg))
  const seen = noticed(s, info, team).filter((x) => !recent.has(x.t)).map((x) => ({ ...x, g: 'day' }))
  const day = Math.floor(Date.now() / 864e5)
  const deck = [...seen]
  for (const [g, , , list] of GROUPS) {
    const pool = list.filter(([, t]) => !recent.has(t))
    const rot = pool.length ? (day * 3) % pool.length : 0
    deck.push(...[...pool.slice(rot), ...pool.slice(0, rot)].map(([e, t]) => ({ e, t, g })))
  }
  const tabs = [...(seen.length ? [['day', '👀', 'Today']] : []), ...GROUPS.map(([g, e, label]) => [g, e, label])]
  const cur = deck[Math.min(idx, deck.length - 1)]
  // cards snap to the middle: work out which one is centred, and scroll to centre one
  const step = (el) => (el.firstChild?.offsetWidth || 1) + 12
  const onDeck = (el) => { const w = el.firstChild?.offsetWidth || 0; const i = Math.max(0, Math.round((el.scrollLeft + el.clientWidth / 2 - 16 - w / 2) / step(el))); if (i !== idx) { setIdx(i); try { navigator.vibrate?.(4) } catch { /* ignore */ } } }
  const go = (i) => { const el = deckRef.current; if (!el?.firstChild) return; const w = el.firstChild.offsetWidth; el.scrollTo({ left: 16 + i * step(el) + w / 2 - el.clientWidth / 2, behavior: 'smooth' }) }
  const drag = useSheetDrag(onClose)
  const closeNote = () => { setWriting(false); setNote(''); setPickSticker(false) }
  // Tapping anywhere outside the note box folds it away (your words are kept until you send or ✕)
  useEffect(() => {
    if (!writing) return
    const h = (e) => { if (boxRef.current && !boxRef.current.contains(e.target) && !e.target.closest?.('.ci-starters, .ci-own')) { setWriting(false); setPickSticker(false) } }
    const t = setTimeout(() => document.addEventListener('pointerdown', h), 0)
    return () => { clearTimeout(t); document.removeEventListener('pointerdown', h) }
  }, [writing])
  useEscape(() => (writing ? closeNote() : onClose())) // Back closes the note box first
  const rows = [
    ['Streak within budget', s.streak > 0 ? `🔥 ${s.streak} day${s.streak > 1 ? 's' : ''}` : 'Not started yet'],
    ['Habits today', s.habitsTotal > 0 ? (info.fresh ? `${s.habitsDone} of ${s.habitsTotal} ticked` : 'Not yet today') : 'No habits chosen yet'],
    ['Moved today', info.fresh && s.moved ? 'Yes 💪' : 'Not yet'],
    ['Last 7 days', s.weekLogged > 0 ? `${s.weekWithin} of ${s.weekLogged} logged days on budget` : 'Nothing logged yet'],
    ['Workouts, last 7 days', s.weekWorkouts > 0 ? String(s.weekWorkouts) : 'None yet'],
    s.kgChange != null && ['Weight so far', `${s.kgChange < 0 ? '−' : s.kgChange > 0 ? '+' : ''}${Math.abs(s.kgChange).toFixed(1)} kg${s.goalPct != null ? ` · ${s.goalPct}% to goal` : ''}`],
  ].filter(Boolean)
  return createPortal(
    <div className="sheet-wrap" onClick={onClose}>
      <div className={`sheet partner-sheet theme-${s.theme}`} style={drag.style} onClick={(e) => e.stopPropagation()} role="dialog" aria-label={`${s.name}’s progress`}>
        <div className="grabber-zone" {...drag.handle}><div className="grabber" /></div>
        <div className="sheet-head">
          <div className="psh-who">
            <Character kind={s.character} mood="happy" size={56} acc={s.acc} />
            <div><p className="muted">{info.fresh ? 'Active today' : 'Not in yet today'}</p><h2>{s.name}</h2></div>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><IconClose /></button>
        </div>

        {info.fresh && s.wins?.length > 0 && <Kudos s={s} onCheer={onCheer} />}

        <div className="cheer-ideas">
          <div className="ci-head"><b>Make {s.name}’s day</b></div>
          {!seen.length && (
            <p className="ci-quiet">{info.fresh ? `Nothing big to celebrate yet today. Something kind still counts.` : `${s.name} hasn’t opened BankCal yet today. Your note will be waiting.`}</p>
          )}
          <div className="ci-tabs" role="tablist" aria-label="Kinds of cheers">
            {tabs.map(([g, e, label]) => (
              <button key={g} role="tab" aria-selected={cur?.g === g} className={cur?.g === g ? 'on' : ''} onClick={() => go(deck.findIndex((x) => x.g === g))}>{e} {label}</button>
            ))}
          </div>
          <div className="ci-deck" ref={deckRef} onScroll={(e) => onDeck(e.currentTarget)} aria-roledescription="carousel" aria-label="Cheer ideas">
            {deck.map(({ e, t, why, g }, i) => {
              const done = sentKey === t
              return (
                <button key={t} className={`ci-feature paper-${why ? 'real' : PAPERS[i % PAPERS.length]} ${i === idx ? 'on' : ''} ${done ? 'sent' : ''}`} style={{ '--tilt': `${TILTS[i % TILTS.length]}deg` }}
                  onClick={() => (i === idx ? send(t, e) : go(i))} disabled={!!sentKey} aria-label={`${t}${why ? `. ${why}` : ''}`}>
                  {!done && <small className="ci-why">{why ? `👀 ${why}` : x_label(g)}</small>}
                  <span className="ci-big"><span>{done ? '💌' : e}</span></span>
                  <span className="ci-text">{done ? `Sent to ${s.name}!` : t}</span>
                  <span className="ci-go">{done ? 'Posted ✓' : 'Tap to send'}</span>
                </button>
              )
            })}
          </div>
          {hint && deck.length > 1 && <p className="ci-hint" aria-hidden="true">Swipe for more 👉</p>}
          <div className="ci-nav">
            <button className="ci-arrow" onClick={() => go(idx - 1)} disabled={idx === 0} aria-label="Previous idea">‹</button>
            <span className="ci-count" aria-live="polite">{Math.min(idx + 1, deck.length)} / {deck.length}</span>
            <button className="ci-arrow" onClick={() => go(idx + 1)} disabled={idx >= deck.length - 1} aria-label="Next idea">›</button>
          </div>
          {cur && !sentKey && <button className="link-btn ci-own" onClick={() => startNote(cur.t + ' ', cur.e)}>✏️ Say it your way</button>}
        </div>
        <div className="ci-starters" aria-label="Start a note">
          <small>Or in your own words</small>
          <div>{STARTERS.map(([e, t]) => <button key={t} onClick={() => startNote(t, e)}>{e} {t.trim()}…</button>)}<button onClick={() => startNote(note, note ? sticker : '💌')}>{note ? '✏️ My draft' : '✏️ Blank note'}</button></div>
        </div>
        {writing && (
        <div className="note-box" ref={boxRef}>
          <div className="nb-top">
            <small>Note to {s.name}</small>
            <button className="nb-x" onClick={closeNote} aria-label="Close note without sending"><IconClose /></button>
          </div>
          <div className="nb-write">
            <button className="nb-sticker" onClick={() => setPickSticker((x) => !x)} aria-label="Change sticker" aria-expanded={pickSticker}>{sticker}</button>
            <textarea ref={focusNote} value={note} onChange={(e) => setNote(e.target.value.slice(0, 120))} rows={1} placeholder="Your note…" aria-label="Your note" enterKeyHint="send" autoFocus={!reply}
              onFocus={(e) => { const l = e.target.value.length; e.target.setSelectionRange(l, l) }}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); drop() } }} />
            <button className="btn-primary" disabled={!note.trim()} onClick={drop}>Send</button>
          </div>
          {pickSticker && (
            <div className="nb-stickers" role="radiogroup" aria-label="Sticker">
              {STICKERS.map((e) => <button key={e} role="radio" aria-checked={sticker === e} className={sticker === e ? 'on' : ''} onClick={() => { setSticker(e); setPickSticker(false) }}>{e}</button>)}
            </div>
          )}
          {note.length > 90 && <small className="nb-count">{120 - note.length} left</small>}
        </div>
        )}
        <p className="fine center ci-foot">Lands on {s.name}’s Today like a sticky note 📌</p>

        <h3 className="ex-h">{s.name}’s progress</h3>
        <ul className="psh-rows">{rows.map(([k, v]) => <li key={k}><span>{k}</span><b>{v}</b></li>)}</ul>
        {s.kgChange == null && <p className="fine">{s.name} hasn’t switched on sharing weight progress.</p>}

        {team && <TeamGoal team={team} split={`${me ?? 'You'}: ${myTicks} · ${s.name}: ${s.weekTicks ?? 0}`} />}
        <button className="btn-soft share-us" onClick={onShare}>💞 Share us as a picture</button>


        <h3 className="ex-h">Between you</h3>
        <p className="cheer-sum">You sent <b>{countOf(sent)}</b> · {s.name} sent <b>{countOf(got)}</b>{todayN ? <> · <b>{todayN}</b> today</> : ''}</p>
        {log.length > 0 ? (
          <ul className="cheer-log">
            {log.slice(0, allLog ? 30 : 5).map((c, i) => (
              <li key={i} className={c.who === 'You' ? 'mine' : ''}>
                <span><b>{c.who}</b> {cheerText(c)}{c.loved && <i className="cl-loved" title="Loved">❤️</i>}</span>
                <small>{ago(c.at)}</small>
                {c.who !== 'You' && c.msg && c.msg !== '👏' && c.msg !== 'Loved your note' && (
                  <span className="cl-acts">
                    <button onClick={() => onShareNote(c)} aria-label={`Share ${s.name}’s note as a picture`}>📤</button>
                    {!c.loved && <button onClick={() => onCheer('Loved your note', '❤️')} aria-label={`Love ${s.name}’s note`}>❤️</button>}
                    {!c.loved && <button onClick={() => { setWriting(true); setTimeout(() => { noteRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }); noteRef.current?.focus() }, 50) }}>Reply</button>}
                  </span>
                )}
              </li>
            ))}
          </ul>
        ) : <p className="fine">Nothing yet. Send the first one!</p>}
        {log.length > 5 && <button className="link-btn cl-more" onClick={() => setAllLog((x) => !x)}>{allLog ? 'Show less' : `Show all (${Math.min(30, log.length)})`}</button>}
      </div>
    </div>
  , document.body)
}

// Settings: link a partner with a code.
export function PartnerSettings({ partner, profile, updateProfile }) {
  const { partners, shares, createInvite, acceptInvite, removePartner, push } = partner
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const run = async (fn) => { setBusy(true); setMsg(''); try { await fn() } catch (e) { setMsg(e.message || 'Something went wrong. Try again.') } setBusy(false) }
  return (
    <>
      <h2 className="group-title" id="partner">Partner</h2>
      <div className="card partner-set">
        {partners.map((id) => (
          <div className="ps-row" key={id}>
            <span><b>{shares[id]?.name ?? 'Connecting…'}</b><small>Linked</small></span>
            <button className="link-btn danger" onClick={() => removePartner(id)}>Remove</button>
          </div>
        ))}
        {profile.inviteCode ? (
          <div className="ps-code">
            <span>Your code</span>
            <b>{profile.inviteCode}</b>
            <small>Send this code to your partner or a friend. They enter it under Settings → Partner, and you link automatically.</small>
          </div>
        ) : (
          <button className="btn-soft" disabled={busy} onClick={() => run(createInvite)}>Get a code to share</button>
        )}
        <form className="ps-enter" onSubmit={(e) => { e.preventDefault(); run(async () => { const n = await acceptInvite(code); setCode(''); setMsg(`Linked with ${n} 🎉`) }) }}>
          <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 6))} placeholder="Enter their code…" aria-label="Partner code" autoCapitalize="characters" autoComplete="off" spellCheck={false} />
          <button className="btn-soft" disabled={busy || code.length !== 6}>Link</button>
        </form>
        {msg && <p className="ps-msg" role="status">{msg}</p>}
        {partners.length > 0 && push && (
          <label className="ps-share">
            <span><b>Notify me</b> on this phone when I’m cheered{!push.supported && ' (open BankCal from your Home Screen to turn this on)'}</span>
            <input type="checkbox" className="switch" checked={push.on} disabled={busy} onChange={(e) => run(e.target.checked ? push.turnOn : push.turnOff)} />
          </label>
        )}
        <label className="ps-share">
          <span>Share my <b>saved foods and workouts</b>, so my partner can log them without setting them up again</span>
          <input type="checkbox" className="switch" checked={profile.shareFoods !== false} onChange={(e) => updateProfile({ shareFoods: e.target.checked })} />
        </label>
        <label className="ps-share">
          <span>Also share my <b>weight progress</b> (kg lost so far and % to goal, not my actual weight)</span>
          <input type="checkbox" className="switch" checked={!!profile.shareWeight} onChange={(e) => updateProfile({ shareWeight: e.target.checked })} />
        </label>
      </div>
      <p className="fine">Link up to 5 people: a partner, family or friends. Anyone you link can send you cheers and notes, and you can send them back.</p>
      <p className="fine">Partners always see your streak, habits ticked, whether you moved today, and how many of the last 7 days were on budget. Plus your saved foods and workouts if that’s ticked. Never your daily calories, what you ate, actual weight or journal.</p>
    </>
  )
}

// One-tap reactions on your partner's wins today. Each sends a little cheer (they hear a chime).
const REACTS = ['👏', '❤️', '🔥']
function Kudos({ s, onCheer }) {
  const key = `bankcal:kudos:${s.uid ?? s.name}:${s.day}`
  const [given, setGiven] = useState(() => { try { return JSON.parse(localStorage.getItem(key) || '{}') } catch { return {} } })
  const give = (w, r) => {
    if (given[w.id] === r) return
    const next = { ...given, [w.id]: r }
    setGiven(next)
    try { localStorage.setItem(key, JSON.stringify(next)) } catch { /* ignore */ }
    try { navigator.vibrate?.(8) } catch { /* ignore */ }
    onCheer(`${r} ${w.t}`, r)
  }
  return (
    <section className="kudos">
      <p className="kd-head"><b>{s.name}’s wins today</b><small>Tap to react. They’ll hear it.</small></p>
      <div className="card kd-list">
        {s.wins.map((w) => (
          <div key={w.id} className="kd-row">
            <span className="kd-e" aria-hidden="true">{w.e}</span>
            <span className="kd-t">{w.t}</span>
            <span className="kd-btns">
              {REACTS.map((r) => <button key={r} className={given[w.id] === r ? 'on' : ''} aria-pressed={given[w.id] === r} aria-label={`React ${r} to ${w.t}`} onClick={() => give(w, r)}>{r}</button>)}
            </span>
          </div>
        ))}
      </div>
      <p className="kd-note">Only wins show here, never what they ate or their weight.</p>
    </section>
  )
}
