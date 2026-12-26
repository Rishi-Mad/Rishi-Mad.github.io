// Cycle-accurate model of a four-entry synchronous FIFO, with an optional planted bug.

export const DEPTH = 4

export type Fifo = { mem: number[]; wr: number; rd: number; count: number; expected: number[]; next: number }
export type Cycle = {
  wrEn: boolean
  wrData: number
  rdEn: boolean
  rdData: number | null
  full: boolean
  empty: boolean
  count: number
  failure?: string
}

export const reset = (): Fifo => ({ mem: Array(DEPTH).fill(0), wr: 0, rd: 0, count: 0, expected: [], next: 0xa0 })

/** Samples the signals, checks them, then applies one rising clock edge. */
export function clock(f: Fifo, wrEn: boolean, rdEn: boolean, buggy: boolean): [Fifo, Cycle] {
  const full = buggy ? f.count > DEPTH : f.count === DEPTH
  const empty = f.count === 0
  const write = wrEn && !full
  const read = rdEn && !empty
  const rdData = empty ? null : f.mem[f.rd]

  // The scoreboard is the reference model: a plain queue that remembers what should come out.
  let failure: string | undefined
  if (f.count > DEPTH) failure = `count reached ${f.count} in a FIFO that holds ${DEPTH}`
  else if (read && rdData !== f.expected[0]) failure = 'read data does not match what was written'

  const mem = write ? f.mem.with(f.wr, f.next) : f.mem
  const queued = write ? [...f.expected, f.next] : f.expected
  const after: Fifo = {
    mem,
    wr: write ? (f.wr + 1) % DEPTH : f.wr,
    rd: read ? (f.rd + 1) % DEPTH : f.rd,
    count: f.count + Number(write) - Number(read),
    expected: read ? queued.slice(1) : queued,
    next: write ? (f.next + 1) & 0xff : f.next,
  }
  return [after, { wrEn, wrData: f.next, rdEn, rdData, full, empty, count: f.count, failure }]
}
