// Daily words. One Bible verse per day in the NLT (via /api/verse and Tyndale's
// official NLT API), falling back to the public-domain WEB if the NLT key isn't set.
// Cached per day so it still shows offline. Plus one famous motivational saying.
import { useEffect, useState } from 'react'
import { dailyMotivation } from './motivation.js'
import { REFLECTIONS } from './reflections.js'
import { CONTEXT } from './context.js'

// The day's verse, in the order it's shown: one a day from VERSES_FROM, then round again. The list
// goes by the date alone, so every phone and computer shows the same verse on the same day.
// Each one needs an entry in reflections.js and context.js. To add more, put them at the end.
export const VERSES_FROM = '2026-12-25'
export const BIBLE_REFS = [
  'Luke 2:10-11', 'Zechariah 4:10', 'John 10:10', 'Romans 12:1', 'Proverbs 19:21', 'Lamentations 3:22-23',
  'Proverbs 14:30', 'Genesis 1:31', 'Proverbs 11:25', '1 Corinthians 9:24-25', 'Proverbs 12:25', 'Ecclesiastes 4:9-10',
  '1 Corinthians 6:19-20', 'Matthew 7:7-8', 'Revelation 21:5', 'Romans 12:2', 'Ephesians 2:10', '1 Thessalonians 5:16-18',
  'Psalm 139:14', 'Luke 1:37', 'Psalm 145:18', 'Exodus 33:14', 'Psalm 27:1', 'Matthew 6:33',
  'Psalm 46:1', 'Isaiah 55:2', 'Proverbs 15:17', '2 Timothy 1:7', 'Romans 8:38-39', 'Matthew 5:16',
  'Proverbs 16:3', 'Acts 20:35', 'Isaiah 30:15', 'Hebrews 12:1', 'Psalm 19:14', 'John 1:5',
  '1 Corinthians 10:31', 'Ecclesiastes 9:7', 'Luke 12:6-7', 'Psalm 118:24', 'Colossians 3:12-14', 'Psalm 139:23-24',
  'Hebrews 12:11', 'John 8:12', 'Proverbs 3:5-6', 'John 15:5', 'Psalm 4:8', '3 John 1:2',
  'Psalm 90:12', 'Proverbs 27:17', 'John 14:27', 'Galatians 6:9', 'Hebrews 13:8', 'Matthew 6:34',
  'Philippians 4:13', 'Psalm 62:5-6', 'John 21:12', 'Isaiah 40:31', 'Psalm 127:2', 'Mark 6:31',
  'Psalm 23:1-3', 'Joshua 1:9', 'Psalm 143:8', 'Habakkuk 3:17-18', 'Psalm 103:2-5', 'Proverbs 25:28',
  'Psalm 16:11', 'Nehemiah 8:10', 'Ephesians 3:20', 'James 1:2-4', 'Matthew 11:28', '1 Timothy 4:8',
  'Matthew 4:4', 'Zephaniah 3:17', 'John 6:35', 'Isaiah 26:3', '1 Corinthians 16:13', 'Micah 6:8',
  'Psalm 73:26', 'James 1:12', 'Proverbs 4:23', 'Ecclesiastes 3:1', 'Galatians 5:22-23', 'Psalm 34:8',
  'Romans 15:13', 'Jeremiah 29:11', 'Romans 8:28', 'Isaiah 41:10', 'Proverbs 13:4', '2 Corinthians 12:9',
  'Psalm 121:1-2', 'Proverbs 21:5', 'Deuteronomy 31:6', 'Colossians 3:23', 'Psalm 37:5', '2 Corinthians 5:17',
  'Philippians 1:6', 'Romans 5:3-4', 'Philippians 4:6-7', 'Proverbs 17:22', '1 Peter 5:7', 'John 16:33',
  'Hebrews 10:23', 'Titus 2:11-12',
]

// Verses for the end-of-day card. None of them is also a daily verse, so the card never repeats the morning.
export const GOOD_REFS = [
  '1 Corinthians 15:58', 'Psalm 126:3', 'Hebrews 6:10', 'Psalm 116:7', '2 Corinthians 9:8', 'Proverbs 3:24',
  'Psalm 28:7', 'Colossians 3:17', 'Psalm 92:1-2', 'James 1:17', 'Psalm 9:1', 'Matthew 25:21',
  'Psalm 100:4-5', 'Philippians 4:4', 'Isaiah 12:2', 'Psalm 63:7-8', '2 Corinthians 4:16', 'Psalm 107:1',
  'Proverbs 16:9', 'Psalm 30:11-12', '1 Thessalonians 5:24', 'Jeremiah 17:7-8', 'Psalm 138:8', 'Ephesians 5:20',
  'Isaiah 25:1', 'Psalm 136:1', '2 Thessalonians 3:16', 'Psalm 115:1', 'Romans 11:36', 'Psalm 150:6',
  'Numbers 6:24-26',
]
export const OVER_REFS = [
  'Isaiah 43:19', 'Psalm 145:8-9', 'Philippians 3:13-14', 'Psalm 103:13-14', 'Romans 8:31-32', 'Isaiah 46:4',
  'Psalm 55:22', 'John 1:16', 'Isaiah 40:11', 'Hebrews 4:16', 'Psalm 94:18-19', '1 John 3:1',
  'Psalm 86:5', 'Ephesians 2:4-5', 'Isaiah 54:10', 'Psalm 147:3', 'Psalm 34:18',
]

const dayNumber = (key) => Math.floor(Date.UTC(...key.split('-').map((n, i) => (i === 1 ? +n - 1 : +n))) / 86400000)
export const pick = (list, key, offset = 0) => (list.length ? list[(((dayNumber(key) + offset) % list.length) + list.length) % list.length] : null)

async function fetchVerse(ref) {
  try {
    const r = await fetch(`/api/verse?ref=${encodeURIComponent(ref)}&v=2`)
    if (r.ok) return await r.json()
  } catch { /* fall through to WEB */ }
  const r = await fetch(`https://bible-api.com/${encodeURIComponent(ref)}?translation=web`)
  if (!r.ok) throw new Error('verse unavailable')
  const j = await r.json()
  return { text: j.text.replace(/\s+/g, ' ').trim(), reference: j.reference, version: 'WEB' }
}

// Load (and cache) one verse by reference.
export function useVerse(ref, cacheTag) {
  const cacheKey = `bankcal:verse3:${cacheTag}:${ref}`
  const read = () => { try { return JSON.parse(localStorage.getItem(cacheKey)) } catch { return null } }
  // The loaded verse is remembered together with the day and reference it belongs to,
  // so when the day (or wake time) changes it can never be shown against another day's reflection.
  const [state, setState] = useState(() => ({ key: cacheKey, verse: read() }))
  const verse = state.key === cacheKey ? state.verse : read()
  useEffect(() => {
    const cur = read()
    setState({ key: cacheKey, verse: cur })
    // re-check once per open if we only have the WEB fallback, so NLT appears as soon as it's available
    if (!ref || (cur?.text && cur.version !== 'WEB') || !navigator.onLine) return
    let alive = true
    fetchVerse(ref)
      .then((v) => {
        try { localStorage.setItem(cacheKey, JSON.stringify(v)) } catch { /* storage full */ }
        if (alive) setState({ key: cacheKey, verse: v })
      })
      .catch(() => {})
    return () => { alive = false }
  }, [ref, cacheKey]) // eslint-disable-line react-hooks/exhaustive-deps
  return verse?.text ? { ...verse, reference: ref } : { text: null, reference: ref, version: '' }
}

export function useDailyWords(dayKey) {
  const ref = pick(BIBLE_REFS, dayKey, -dayNumber(VERSES_FROM))
  const verse = useVerse(ref, dayKey)
  return { verse, reflection: REFLECTIONS[ref] ?? null, context: CONTEXT[ref] ?? null, motivation: dailyMotivation(dayKey) }
}
