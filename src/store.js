// Cloud store. Each person's data lives under users/{uid} in Firestore.
// Firestore's on-device cache means reads and writes work offline and
// sync automatically when the phone is back online.
import { useCallback, useEffect, useState } from 'react'
import { collection, deleteDoc, deleteField, doc, getDocs, limit, onSnapshot, orderBy, query, setDoc, updateDoc, writeBatch } from 'firebase/firestore'
import { db, leaving, removeSignIn } from './firebase'
import { dayKey, macrosOf } from './calc'

// You two are set up automatically; everyone else picks their own.
const PRESETS = {
  'jassim.alfonso@gmail.com': { name: 'Fart Monster', character: 'egg', theme: 'moss', sex: 'm', onboarded: true },
  'christinenantonio@gmail.com': { name: 'Sewer Butt', character: 'avocado', theme: 'plum', sex: 'f', onboarded: true },
}

const BLANK = {
  name: '', character: 'mochi', theme: 'sky', sex: 'm', age: '', height: '', weight: '',
  activity: 'sedentary', goal: 'lose025', customBudget: '', mode: 'light', onboarded: false,
}

// Clear logged progress but keep who you are and your goal.
async function wipeProgress(uid) {
  const snap = await getDocs(collection(db, 'users', uid, 'entries'))
  for (let i = 0; i < snap.docs.length; i += 450) {
    const b = writeBatch(db)
    snap.docs.slice(i, i + 450).forEach((d) => b.delete(d.ref))
    await b.commit()
  }
  const today = dayKey()
  await updateDoc(doc(db, 'users', uid), {
    days: {}, badges: deleteField(), trainPlan: deleteField(), maintainWeight: deleteField(), freshStart: today,
    startDate: today, // a plan restarts from today; its end date stays
  })
  try { Object.keys(localStorage).filter((k) => /^bankcal:(morning|bedtime):/.test(k)).forEach((k) => localStorage.removeItem(k)) } catch { /* ignore */ }
}

// Everyone starts with a clean slate on the first open from 16 November 2026.
const FRESH_FROM = '2026-11-16'

export function useStore(user) {
  const [profile, setProfile] = useState(null)
  const [entries, setEntries] = useState([])
  const uid = user.uid

  useEffect(() => {
    const ref = doc(db, 'users', uid)
    const unsubProfile = onSnapshot(ref, (snap) => {
      if (snap.exists()) {
        const data = snap.data()
        // one-time: Fart Monster becomes the fried egg, Sewer Butt the avocado
        const preset = PRESETS[user.email?.toLowerCase()]
        // one-time: switch everyone who was on 'auto' to the new light default
        if (!data.lightV1) {
          setDoc(ref, { lightV1: true, ...(data.mode === 'auto' || !data.mode ? { mode: 'light' } : {}) }, { merge: true })
        }
        if (preset && !data.buddyV2) {
          setDoc(ref, { character: preset.character, buddyV2: true }, { merge: true })
        }
        if (!data.freshV1 && dayKey() >= FRESH_FROM) {
          setDoc(ref, { freshV1: true }, { merge: true }).then(() => wipeProgress(uid))
        }
        setProfile({ ...BLANK, ...data })
      } else if (!snap.metadata.fromCache && !leaving.on) {
        const preset = PRESETS[user.email?.toLowerCase()] ?? { name: user.displayName?.split(' ')[0] ?? '' }
        const fresh = { ...BLANK, ...preset, email: user.email, createdAt: Date.now(), freshV1: true }
        setProfile(fresh)
        setDoc(ref, fresh, { merge: true })
      }
    })
    const q = query(collection(db, 'users', uid, 'entries'), orderBy('ts', 'desc'), limit(500))
    const unsubEntries = onSnapshot(q, (snap) => setEntries(snap.docs.map((d) => ({ id: d.id, ...d.data() }))))
    return () => { unsubProfile(); unsubEntries() }
  }, [uid, user.email, user.displayName])

  const updateProfile = useCallback((patch) => {
    if (leaving.on) return
    setProfile((p) => ({ ...p, ...patch }))
    setDoc(doc(db, 'users', uid), patch, { merge: true })
  }, [uid])

  // Per-day log (steps, treadmill, weight) kept in the profile doc as days.{YYYY-MM-DD}.
  const setDay = useCallback((key, patch) => {
    if (leaving.on) return
    setProfile((p) => ({ ...p, days: { ...(p.days ?? {}), [key]: { ...(p.days?.[key] ?? {}), ...patch } } }))
    // drop empty (undefined) fields first: the database refuses them
    const clean = JSON.parse(JSON.stringify(patch))
    setDoc(doc(db, 'users', uid), { days: { [key]: clean } }, { merge: true }).catch((e) => console.error('Couldn’t save the day', e))
  }, [uid])

  const addEntry = useCallback((e) => {
    const ref = doc(collection(db, 'users', uid, 'entries'))
    const now = new Date()
    const entry = { ts: now.getTime(), day: e.day ?? dayKey(now), name: e.name, kcal: e.kcal, meal: e.meal, photo: e.photo ?? null, ...(e.cat ? { cat: e.cat } : {}), ...(e.full > 0 ? { full: Math.round(e.full) } : {}), ...(e.serving ? { serving: String(e.serving).slice(0, 30) } : {}), ...macrosOf(e) }
    setDoc(ref, entry) // the local cache updates instantly; the cloud catches up when online
    return ref.id
  }, [uid])

  const removeEntry = useCallback((id) => { deleteDoc(doc(db, 'users', uid, 'entries', id)) }, [uid])
  const updateEntry = useCallback((id, patch) => {
    const keep = Object.fromEntries(Object.entries(patch).filter(([k]) => ['name', 'kcal', 'meal', 'photo', 'cat', 'serving', 'full', 'p', 'c', 'f'].includes(k)))
    setDoc(doc(db, 'users', uid, 'entries', id), keep, { merge: true })
  }, [uid])

  const resetProgress = useCallback(async () => {
    setProfile((p) => ({ ...p, days: {}, badges: undefined, trainPlan: undefined, maintainWeight: undefined }))
    setEntries([])
    await wipeProgress(uid)
  }, [uid])

  // Delete everything this account holds, then the sign-in itself. Returns 'done', or 'signin'
  // when the data is gone but Google wants a fresh sign-in before the account can be removed.
  const deleteAccount = useCallback(async (inviteCode) => {
    leaving.on = true // nothing may be written back while we delete
    try {
      const snap = await getDocs(collection(db, 'users', uid, 'entries'))
      for (let i = 0; i < snap.docs.length; i += 450) {
        const b = writeBatch(db)
        snap.docs.slice(i, i + 450).forEach((d) => b.delete(d.ref))
        await b.commit()
      }
      if (inviteCode) await deleteDoc(doc(db, 'invites', inviteCode)).catch(() => {})
      await deleteDoc(doc(db, 'shares', uid)).catch(() => {})
      await deleteDoc(doc(db, 'users', uid))
      try { Object.keys(localStorage).filter((k) => k.startsWith('bankcal:')).forEach((k) => localStorage.removeItem(k)) } catch { /* ignore */ }
    } catch (e) { leaving.on = false; throw e }
    return removeSignIn()
  }, [uid])

  return { profile, entries, updateProfile, setDay, addEntry, removeEntry, updateEntry, resetProgress, deleteAccount }
}

// Shrink a camera photo to small JPEGs: one per size asked for, biggest first.
// The photo is opened once and each smaller size is made from the one before, then everything is
// let go straight away. (A phone photo takes around 50 MB while open. Opening it twice at once,
// for a few photos in a row, could leave an iPhone with no memory to spare.)
export function shrinkPhoto(file, sizes = [280]) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    const free = () => { URL.revokeObjectURL(url); img.onload = img.onerror = null; img.src = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==' }
    img.onload = () => {
      try {
        const out = []
        let from = img, fw = img.naturalWidth || img.width, fh = img.naturalHeight || img.height, prev = null
        for (const max of [...sizes].sort((a, b) => b - a)) {
          const scale = Math.min(1, max / Math.max(fw, fh))
          const c = document.createElement('canvas')
          c.width = Math.max(1, Math.round(fw * scale)); c.height = Math.max(1, Math.round(fh * scale))
          c.getContext('2d').drawImage(from, 0, 0, c.width, c.height)
          out.push([max, c.toDataURL('image/jpeg', 0.68)])
          if (prev) prev.width = prev.height = 0 // hands the memory back now, not whenever the phone gets round to it
          from = prev = c; fw = c.width; fh = c.height
        }
        if (prev) prev.width = prev.height = 0
        free()
        resolve(sizes.map((m) => out.find(([k]) => k === m)[1]))
      } catch (e) { free(); reject(e) }
    }
    img.onerror = (e) => { free(); reject(e) }
    img.src = url
  })
}
export const compressPhoto = (file, max = 280) => shrinkPhoto(file, [max]).then(([one]) => one)
