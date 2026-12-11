import { test } from 'node:test'
import assert from 'node:assert/strict'
import { hashKey, localDay, readSteps } from '../api/steps.js'

test('step counts are read safely', () => {
  assert.equal(readSteps('8234'), 8234)
  assert.equal(readSteps('8,234'), 8234)
  assert.equal(readSteps('8234.6'), 8235)
  assert.equal(readSteps(''), null)
  assert.equal(readSteps('0'), 0)
  assert.equal(readSteps('9999999'), null)
})
test('the day is worked out where the person is', () => {
  const t = new Date('2026-12-06T21:30:00Z') // 01:30 on the 7th in Dubai
  assert.equal(localDay('Asia/Dubai', t), '2026-12-07')
  assert.equal(localDay('Australia/Sydney', t), '2026-12-07')
  assert.equal(localDay('America/New_York', t), '2026-12-06')
  assert.equal(localDay('Not/AZone', t), '2026-12-07')
})
test('keys are stored as a hash, never as themselves', () => {
  assert.equal(hashKey('abc').length, 64)
  assert.notEqual(hashKey('abc'), 'abc')
})

test('dead notification addresses become quoted Firestore field paths', async () => {
  const { deadPath } = await import('../api/push.js')
  assert.equal(deadPath('k3j9x2a1'), 'push.`k3j9x2a1`')
  assert.equal(deadPath('9abc`x'), 'push.`9abcx`')
})
