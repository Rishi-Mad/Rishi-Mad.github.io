// The butterflies. Each one is a classic RTL bug, and catching it adds it to the bug jar.

export type Bug = { id: string; name: string; wings: [string, string]; what: string; caughtBy: string }

export const bugs: Bug[] = [
  {
    id: 'latch',
    name: 'Inferred latch',
    wings: ['#f28fb5', '#b8497f'],
    what: 'A combinational block forgets to assign its output on one path, so synthesis adds memory nobody asked for.',
    caughtBy: 'Lint. Give every output a default at the top of the block.',
  },
  {
    id: 'cdc',
    name: 'Missing synchronizer',
    wings: ['#6f9bff', '#2a48e0'],
    what: 'A signal crosses into another clock domain unprotected and now and then goes metastable.',
    caughtBy: 'Clock domain crossing analysis. Two flops in a row for a single bit.',
  },
  {
    id: 'race',
    name: 'Blocking race',
    wings: ['#f6d44d', '#d9803f'],
    what: 'Two clocked blocks use = instead of <=, so the result depends on which one the simulator runs first.',
    caughtBy: 'Lint. Nonblocking assignments for anything clocked.',
  },
  {
    id: 'fifo',
    name: 'FIFO off by one',
    wings: ['#8fdb7e', '#3f9d5a'],
    what: 'The full flag rises one entry late and the next write lands on data nobody has read.',
    caughtBy: 'An assertion on the count. Open Waves to plant this one yourself.',
  },
  {
    id: 'handshake',
    name: 'Dropped valid',
    wings: ['#b79af0', '#7a55c7'],
    what: 'Valid goes low before ready arrives, and the transfer quietly never happens.',
    caughtBy: 'An assertion: once valid is high, it stays high until ready.',
  },
  {
    id: 'xprop',
    name: 'X-optimism',
    wings: ['#f6f5ee', '#8a8ba3'],
    what: 'An if statement treats an unknown value as false, so a register that was never reset looks fine in RTL.',
    caughtBy: 'Gate-level simulation, or simulating with X-propagation on.',
  },
  {
    id: 'truncation',
    name: 'Lost carry',
    wings: ['#f7b96b', '#d8434a'],
    what: 'Two 8-bit numbers are added into an 8-bit result, and the ninth bit falls on the floor.',
    caughtBy: 'Lint width checks, and a test that uses the largest values.',
  },
  {
    id: 'loop',
    name: 'Combinational loop',
    wings: ['#7fd6d0', '#1f7f86'],
    what: 'An output feeds back into its own logic with no register between, so it can chase itself forever.',
    caughtBy: 'Lint or synthesis. Break the loop with a flop.',
  },
]
