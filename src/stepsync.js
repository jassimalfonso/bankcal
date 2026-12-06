// Steps from an iPhone: a private link that an iPhone Shortcut calls with Apple Health's step count.
// BankCal keeps only a hash of the key (profile.stepKey); this phone keeps the key itself so the link
// can be shown again. Android has no way for a web app to read steps, so there it's the + buttons.
const store = (uid) => `bankcal:stepkey:${uid}`
export const isIOS = () => typeof navigator !== 'undefined' && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))

export async function hashKey(key) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key))
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('')
}
export function newKey() {
  const b = crypto.getRandomValues(new Uint8Array(18))
  return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
export const savedKey = (uid) => { try { return localStorage.getItem(store(uid)) || '' } catch { return '' } }
export const keepKey = (uid, key) => { try { if (key) localStorage.setItem(store(uid), key); else localStorage.removeItem(store(uid)) } catch { /* ignore */ } }
export const stepLink = (key) => `${location.origin}/api/steps?key=${key}&steps=`
