// Guests: gentle reminders to sign in so their progress is kept, and the sign-in itself.
import { useEffect, useState } from 'react'
import { redirectResult, saveGuest, switchToExisting } from '../firebase'

const DEMO = import.meta.env.MODE === 'demo'

// One hook for every "Sign in to save" button: links Google to the guest account
export function useSaveGuest(notify) {
  const [busy, setBusy] = useState(false)
  const [clash, setClash] = useState(null) // that Google account already has BankCal
  const [err, setErr] = useState('')
  // a phone signs in by leaving the page and coming back: pick the answer up here
  useEffect(() => {
    let live = true
    redirectResult.then((r) => { if (live && r?.operationType === 'link') notify?.('Signed in. Your progress is saved to your Google account ✅') })
      .catch((e) => { if (!live) return; if (e?.code === 'auth/credential-already-in-use' || e?.code === 'auth/email-already-in-use') setClash(e); else if (e?.code && !/cancel|closed/.test(e.code)) setErr('Couldn’t sign in. Check your connection and try again.') })
    return () => { live = false }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const go = async () => {
    if (DEMO) { notify?.('In the real app this opens Google sign-in'); return }
    setBusy(true); setErr('')
    try {
      const r = await saveGuest()
      if (r) notify?.('Signed in. Your progress is saved to your Google account ✅')
    } catch (e) {
      if (e?.code === 'auth/credential-already-in-use' || e?.code === 'auth/email-already-in-use') setClash(e)
      else if (!/cancel|closed/.test(e?.code ?? '')) setErr('Couldn’t sign in. Check your connection and try again.')
    } finally { setBusy(false) }
  }
  return { go, busy, clash, setClash, err }
}

// Shown when the Google account picked already has its own BankCal
export function ClashNote({ clash, setClash }) {
  if (!clash) return null
  return (
    <div className="guest-clash" role="alert">
      <p><b>That Google account already uses BankCal.</b> You can switch to it, but what you logged as a guest stays behind on the guest trial.</p>
      <div className="gc-btns">
        <button className="btn-primary" onClick={() => switchToExisting(clash).catch(() => setClash(null))}>Switch to that account</button>
        <button className="btn-soft" onClick={() => setClash(null)}>Stay as guest</button>
      </div>
    </div>
  )
}

// The banner on Today. "Later" hides it for the rest of the day; it never goes for good.
export function GuestBanner({ notify, today, days = 0, left = 30 }) {
  const soon = left <= 7
  const key = `bankcal:guest-later:${today}`
  const [later, setLater] = useState(() => { try { return !!localStorage.getItem(key) } catch { return false } })
  const s = useSaveGuest(notify)
  if (later && !soon && !s.clash) return null
  return (
    <section className="guest-banner" aria-label="You’re trying BankCal as a guest">
      <span className="gb-icon" aria-hidden="true">👋</span>
      <div className="gb-main">
        <b>{days >= 2 ? `${days} days logged as a guest` : 'You’re trying BankCal as a guest'}</b>
        <small>{soon ? `Guest trials last 30 days. ${left <= 1 ? 'Yours ends today' : `Yours ends in ${left} days`}, so sign in to keep your progress.` : 'Sign in to keep your progress and use it on any phone.'}</small>
      </div>
      <div className="gb-btns">
        <button className="btn-primary" disabled={s.busy} onClick={s.go}>{s.busy ? 'Opening Google…' : 'Sign in to save'}</button>
        {!soon && <button className="link-btn" onClick={() => { try { localStorage.setItem(key, '1') } catch { /* ignore */ } setLater(true) }}>Later</button>}
      </div>
      {s.err && <p className="fine neg">{s.err}</p>}
      <ClashNote clash={s.clash} setClash={s.setClash} />
    </section>
  )
}

// The account card in Settings, for guests
export function GuestAccount({ notify, left = 30 }) {
  const s = useSaveGuest(notify)
  return (
    <section className="card guest-account">
      <p><b>You’re using BankCal as a guest.</b> Guest trials last 30 days{left < 30 ? ` (${left <= 1 ? 'yours ends today' : `${left} days left`})` : ''}, and only work on this phone. Sign in any time to keep everything.</p>
      <button className="btn-primary" disabled={s.busy} onClick={s.go}>{s.busy ? 'Opening Google…' : 'Sign in with Google to save it'}</button>
      <p className="fine">You keep everything you’ve logged so far. Signing in also unlocks linking with a partner.</p>
      {s.err && <p className="fine neg">{s.err}</p>}
      <ClashNote clash={s.clash} setClash={s.setClash} />
    </section>
  )
}

// A one-line nudge, for the close-day card
export function GuestLine({ notify, left = 30 }) {
  const s = useSaveGuest(notify)
  return (
    <div className="guest-line">
      <span>🔒 {left <= 7 ? `${left <= 1 ? 'Last day' : `${left} days left`} as a guest. Sign in to keep this streak.` : 'Sign in to keep this streak.'}</span>
      <button className="link-btn" disabled={s.busy} onClick={s.go}>Sign in to save</button>
      <ClashNote clash={s.clash} setClash={s.setClash} />
    </div>
  )
}
