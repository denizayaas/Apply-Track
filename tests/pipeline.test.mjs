import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readRows, visibleRows, toCsv } from '../src/pipeline.ts'
const a = {
  id: 'a',
  company: 'İzmir Studio',
  position: 'UI Engineer',
  location: 'İzmir',
  workType: 'Remote',
  status: 'Applied',
  appliedDate: '2026-10-20',
  notes: 'Review "components".',
}
const b = { ...a, id: 'b', company: 'Mosaic', status: 'Offer', appliedDate: '2026-10-25' }
test('a saved empty workspace stays empty after reload', () => {
  assert.deepEqual(readRows(null, [a]), [a])
  assert.deepEqual(readRows('[]', [a]), [])
})
test('malformed or duplicated records cannot replace the saved workspace', () => {
  for (const bad of [
    '{}',
    'invalid',
    JSON.stringify([a, a]),
    JSON.stringify([{ ...a, status: '?' }]),
    JSON.stringify([{ ...a, appliedDate: '2026-02-31' }]),
  ])
    assert.throws(() => readRows(bad, []))
})
test('search handles Turkish names and combines with the stage filter', () => {
  assert.deepEqual(visibleRows([a, b], 'izmir studio', 'Applied'), [a])
  assert.deepEqual(visibleRows([a, b], 'izmir studio', 'Offer'), [])
  assert.deepEqual(visibleRows([a, b], '', 'All'), [b, a])
})
test('CSV preserves quotes and neutralizes spreadsheet formula prefixes', () => {
  const output = toCsv([{ ...a, company: '=formula', notes: 'Tabs, "€"' }])
  assert.ok(output.includes('"\'=formula"'))
  assert.ok(output.includes('"Tabs, ""€"""'))
  assert.ok(output.endsWith('\r\n'))
})
