import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bugs } from '../bugs.ts'
import { clock, reset } from './fifo.ts'
import { cases } from './cases.ts'

const signals = (id: string) => Object.fromEntries(cases.find((c) => c.id === id)!.signals.map((s) => [s.name, s.values]))
const hex = (value: string) => parseInt(value, 16)

/** Each rule from cases.ts, written as a check on one cycle. */
const holds: Record<string, (s: Record<string, string[]>, i: number) => boolean> = {
  handshake: (s, i) => i === 0 || s.valid[i - 1] === '0' || s.ready[i - 1] === '1' || s.valid[i] === '1',
  truncation: (s, i) => hex(s.sum[i]) === hex(s.a[i]) + hex(s.b[i]),
  fifo: (s, i) => s.count[i] !== '4' || s.full[i] === '1',
  latch: (s, i) => s.sel[i] !== '3' || s.y[i] === '00',
  race: (s, i) => i === 0 || (s.q1[i] === s.d[i - 1] && s.q2[i] === s.q1[i - 1]),
  cdc: (s, i) => s.seen_a[i] === s.seen_b[i],
  xprop: (s, i) => s.rst_n[i] === '0' || !Object.values(s).some((values) => values[i] === 'x'),
}

for (const { id, failed, signals: rows } of cases) {
  test(`${id}: the first broken cycle is the one marked`, () => {
    assert.ok(bugs.some((b) => b.id === id))
    assert.ok(rows.every((row) => row.values.length === rows[0].values.length))
    assert.equal(rows[0].values.findIndex((_, i) => !holds[id](signals(id), i)), failed)
  })
}

test('the FIFO waveform is what the buggy model really does', () => {
  const s = signals('fifo')
  let fifo = reset()
  s.count.forEach((count, i) => {
    const [after, cycle] = clock(fifo, s.wr_en[i] === '1', s.rd_en[i] === '1', true)
    fifo = after
    assert.equal(String(cycle.count), count)
    assert.equal(cycle.full ? '1' : '0', s.full[i])
  })
})
