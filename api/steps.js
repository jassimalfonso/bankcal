// Vercel serverless function: an iPhone Shortcut sends today's steps from Apple Health.
//   GET or POST /api/steps?key=<step key>&steps=<total today>[&date=YYYY-MM-DD]
// The key is made in Settings → Steps from your iPhone. Only its SHA-256 is stored (users/{uid}.stepKey),
// so the key itself is never kept by BankCal. Making a new key switches the old one off.
// Steps only go up: a lower number than what's already saved for the day is ignored, so steps added
// by hand in the app (a walk without the phone) aren't wiped by the next sync.
import { createHash } from 'node:crypto'
import { accessToken } from './admin.js'

const PROJECT = 'bankcal-2d763'
const FS = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`
const MAX = 150000

export const hashKey = (key) => createHash('sha256').update(String(key)).digest('hex')
// today's date where the person is (their phone saves its time zone with the key)
export function localDay(tz, now = new Date()) {
  try {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: tz || 'Asia/Dubai', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now).map((x) => [x.type, x.value]))
    return `${p.year}-${p.month}-${p.day}`
  } catch { return localDay('Asia/Dubai', now) }
}
export function readSteps(v) {
  const t = String(v ?? '').replace(/[^\d.]/g, '')
  if (!t) return null
  const n = Math.round(Number(t))
  return Number.isFinite(n) && n >= 0 && n <= MAX ? n : null
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('content-type', 'text/plain; charset=utf-8')
  const q = { ...(req.query || {}), ...(typeof req.body === 'object' && req.body ? req.body : {}) }
  const key = String(q.key || '')
  const steps = readSteps(q.steps)
  if (key.length < 20) return res.status(401).send('BankCal: that step link is missing its key. Copy it again from Settings → Steps from your iPhone.')
  if (steps == null) return res.status(400).send('BankCal: no step count came through. Check the Shortcut passes the steps number at the end of the link.')
  let sa
  try { sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || 'null') } catch { sa = null }
  if (!sa?.private_key) return res.status(503).send('BankCal: step sync isn’t set up on the server yet.')
  try {
    const at = await accessToken(sa)
    const call = async (url, post) => {
      const r = await fetch(url, { method: post ? 'POST' : 'GET', headers: { authorization: `Bearer ${at}`, ...(post ? { 'content-type': 'application/json' } : {}) }, body: post ? JSON.stringify(post) : undefined })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(j.error?.message || `Google said ${r.status}`)
      return j
    }
    const found = await call(`${FS}:runQuery`, { structuredQuery: {
      from: [{ collectionId: 'users' }], select: { fields: [{ fieldPath: 'tz' }] }, limit: 1,
      where: { fieldFilter: { field: { fieldPath: 'stepKey' }, op: 'EQUAL', value: { stringValue: hashKey(key) } } },
    } })
    const doc = found.find?.((x) => x.document)?.document
    if (!doc) return res.status(401).send('BankCal: this step link has been switched off. Make a new one in Settings → Steps from your iPhone.')
    const day = /^\d{4}-\d{2}-\d{2}$/.test(String(q.date || '')) ? String(q.date) : localDay(doc.fields?.tz?.stringValue)
    const path = (f) => `days.\`${day}\`.${f}`
    const cur = await call(`https://firestore.googleapis.com/v1/${doc.name}?mask.fieldPaths=${encodeURIComponent(path('steps'))}`)
    const dayF = cur.fields?.days?.mapValue?.fields?.[day]?.mapValue?.fields
    const had = Number(dayF?.steps?.integerValue ?? dayF?.steps?.doubleValue ?? 0) || 0
    if (steps <= had) return res.send(`BankCal: ${had.toLocaleString('en-US')} steps already saved for ${day}.`)
    await call(`${FS}:commit`, { writes: [{
      update: { name: doc.name, fields: { days: { mapValue: { fields: { [day]: { mapValue: { fields: { steps: { integerValue: String(steps) }, stepsAt: { integerValue: String(Date.now()) } } } } } } } } },
      updateMask: { fieldPaths: [path('steps'), path('stepsAt')] },
      currentDocument: { exists: true },
    }] })
    return res.send(`BankCal: ${steps.toLocaleString('en-US')} steps saved for ${day} 👟`)
  } catch (e) {
    console.error('steps', e?.message)
    return res.status(502).send('BankCal: couldn’t save the steps just now. It will try again next time.')
  }
}
