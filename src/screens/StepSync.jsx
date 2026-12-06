// Settings → Steps from your iPhone: a private link for an iPhone Shortcut that sends Apple Health's steps.
import { useState } from 'react'
import { hashKey, isIOS, keepKey, newKey, savedKey, stepLink } from '../stepsync'

const DEMO = import.meta.env.MODE === 'demo'

export function StepSync({ uid, profile, set, notify }) {
  const [key, setKey] = useState(() => savedKey(uid))
  const [busy, setBusy] = useState(false)
  const on = !!profile.stepKey || (DEMO && !!key)
  const make = async () => {
    setBusy(true)
    try {
      const k = newKey()
      set({ stepKey: await hashKey(k), tz: Intl.DateTimeFormat().resolvedOptions().timeZone })
      keepKey(uid, k); setKey(k)
      notify?.(on ? 'New link made. The old one no longer works.' : 'Your step link is ready')
    } catch { notify?.('Couldn’t make a link on this device') } finally { setBusy(false) }
  }
  const off = () => { set({ stepKey: null }); keepKey(uid, ''); setKey(''); notify?.('Step sync is off') }
  const copy = async () => { try { await navigator.clipboard.writeText(stepLink(key)); notify?.('Link copied') } catch { notify?.('Couldn’t copy. Press and hold the link to copy it') } }
  const link = key ? stepLink(key) : ''
  return (
    <div className="stepsync">
      <p className="fine">Your iPhone can send its step count from Apple Health to BankCal by itself, a few times a day, using the Shortcuts app. Steps only ever go up, so steps you add by hand stay.</p>
      {!isIOS() && <p className="fine">On Android, a web app can’t read your steps, so use the <b>+500</b> to <b>+5,000</b> buttons when you log a workout. They add to today’s total in one tap.</p>}
      {!on && <button className="btn-primary" disabled={busy} onClick={make}>{busy ? 'Making your link…' : 'Make my step link'}</button>}
      {on && !key && (
        <>
          <p className="fine">Step sync is on. This phone doesn’t have the link. To see it here, make a new one (the old one stops working, so update your Shortcut too).</p>
          <div className="ss-btns"><button className="btn-soft" disabled={busy} onClick={make}>Make a new link</button><button className="link-btn" onClick={off}>Turn off</button></div>
        </>
      )}
      {on && key && (
        <>
          <div className="ss-link">
            <input readOnly value={link} aria-label="Your step link" onFocus={(e) => e.target.select()} />
            <button className="btn-primary" onClick={copy}>Copy</button>
          </div>
          <p className="fine">Keep this link private: anyone with it can add steps to your day.</p>
          <ol className="ss-how">
            <li>Open <b>Shortcuts</b> → <b>Automation</b> → <b>+</b> → <b>Time of Day</b>. Pick <b>21:00</b>, <b>Daily</b>, <b>Run Immediately</b>. Tap <b>Next</b>, then <b>New Blank Automation</b>.</li>
            <li>Add <b>Find Health Samples</b>. Set <b>Type</b> to <b>Steps</b>, <b>Start Date</b> to <b>is today</b>, and <b>Group By</b> to <b>Day</b>.</li>
            <li>Add <b>Calculate Statistics</b> and set it to <b>Sum</b> of the Health Samples.</li>
            <li>Add <b>URL</b>. Paste your link, then tap at the very end and insert <b>Statistics</b>.</li>
            <li>Add <b>Get Contents of URL</b>. Tap <b>Done</b>.</li>
            <li>Test it: tap the automation and press <b>▶</b>. Check the number matches the Health app. If it’s higher and you wear an Apple Watch, go back to Find Health Samples, tap <b>Add Filter</b> and set <b>Source</b> is your Apple Watch, so steps aren’t counted twice.</li>
          </ol>
          <p className="fine">Want steps through the day too? Add the same automation at 13:00 and 18:00. A message like “8,234 steps saved” means it worked.</p>
          <div className="ss-btns"><button className="btn-soft" disabled={busy} onClick={make}>Make a new link</button><button className="link-btn" onClick={off}>Turn off</button></div>
        </>
      )}
    </div>
  )
}
