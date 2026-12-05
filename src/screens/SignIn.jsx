import { useEffect, useState } from 'react'
import { tryAsGuest, redirectResult, signIn } from '../firebase'
import BankCard from './BankCard'
import VersionLine from './VersionLine'
import { InstallSheet, installKind, isInstalled } from './Guide'

export default function SignIn() {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [how, setHow] = useState(false)

  useEffect(() => {
    redirectResult.catch((e) => setErr(explain(e)))
  }, [])

  async function go() {
    setBusy(true)
    setErr('')
    try {
      await signIn()
    } catch (e) {
      if (e?.code !== 'auth/popup-closed-by-user' && e?.code !== 'auth/cancelled-popup-request') setErr(explain(e))
      setBusy(false)
    }
  }


  const guestGo = async () => {
    setBusy(true); setErr('')
    try { await tryAsGuest() } catch (e) {
      setErr(e?.code === 'auth/operation-not-allowed' || e?.code === 'auth/admin-restricted-operation' ? 'Guest mode isn’t switched on yet. Please continue with Google for now.' : explain(e))
      setBusy(false)
    }
  }

  return (
    <div className="signin">
      <div className="si-sky" aria-hidden="true"><i /><i /><i /></div>

      <BankCard value={1840} buddies={[{ kind: 'egg', theme: 'moss' }, { kind: 'avocado', theme: 'plum' }]}>
        <ul className="si-tx">
          <li className="in"><span>🚶 10,000 steps</span><b>+259</b></li>
          <li className="out"><span>🍗 Chicken adobo with rice</span><b>−700</b></li>
        </ul>
      </BankCard>

      <div className="si-copy">
        <h1>Spend calories like money.</h1>
        <p>Set a daily budget, log what you eat, earn more when you move. Watch your savings add up.</p>
      </div>

      <button className="btn-google" onClick={go} disabled={busy}>
        <svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
          <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
          <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
          <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
        </svg>
        {busy ? 'Signing in…' : 'Continue with Google'}
      </button>
      <button className="btn-soft si-guest" onClick={guestGo} disabled={busy}>Try it first as a guest</button>
      {err && <p className="err" role="alert">{err}</p>}
      <p className="si-fine">Free, private to you, and works offline. Guest trials last 30 days on this phone. Sign in any time to keep your progress.</p>
      {!isInstalled() && installKind() !== 'desktop' && (
        <button className="link-btn si-install" onClick={() => setHow(true)}>
          {installKind().startsWith('ios') ? '📲 On iPhone? Add it to your home screen first, then sign in there' : '📲 Add it to your home screen'}
        </button>
      )}
      {how && <InstallSheet onClose={() => setHow(false)} />}
      <VersionLine />
    </div>
  )
}

function explain(e) {
  if (!navigator.onLine) return 'You’re offline. Connect to the internet to sign in the first time.'
  const code = e?.code ?? 'unknown'
  if (code === 'auth/operation-not-allowed') return 'Google sign-in is switched off in Firebase. Turn it on in Authentication → Sign-in method.'
  if (code === 'auth/unauthorized-domain') return 'This web address isn’t on Firebase’s Authorized domains list yet.'
  return `Sign-in didn’t work (${code}). Please try again.`
}
