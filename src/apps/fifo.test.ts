import assert from 'node:assert/strict'
import { test } from 'node:test'
import { clock, DEPTH, reset, type Cycle } from './fifo.ts'

function run(traffic: [write: boolean, read: boolean][], buggy = false) {
  let fifo = reset()
  const cycles: Cycle[] = []
  for (const [write, read] of traffic) {
    const [after, cycle] = clock(fifo, write, read, buggy)
    fifo = after
    cycles.push(cycle)
  }
  return cycles
}

const write: [boolean, boolean] = [true, false]
const read: [boolean, boolean] = [false, true]

test('data comes out in the order it went in', () => {
  const cycles = run([write, write, write, read, read, read, read])
  assert.deepEqual(cycles.slice(3).map((c) => c.rdData), [0xa0, 0xa1, 0xa2, null])
})

test('full rises after the fourth write and blocks the fifth', () => {
  const cycles = run(Array(DEPTH + 2).fill(write))
  assert.deepEqual(cycles.map((c) => c.full), [false, false, false, false, true, true])
  assert.equal(cycles.at(-1)?.count, DEPTH)
})

test('the correct FIFO survives long random traffic', () => {
  let seed = 7
  const coin = () => (seed = (seed * 48271) % 2147483647) % 2 === 0
  const traffic = Array.from({ length: 5000 }, (): [boolean, boolean] => [coin(), coin()])
  assert.equal(run(traffic).find((c) => c.failure), undefined)
})

test('the planted bug overflows and is caught on the next cycle', () => {
  const cycles = run(Array(DEPTH + 2).fill(write), true)
  assert.equal(cycles.findIndex((c) => c.failure), DEPTH + 1)
})
