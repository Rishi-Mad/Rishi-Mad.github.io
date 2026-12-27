// One broken waveform per bug. The ids match src/bugs.ts, which has the names and explanations.
import type { Signal } from './Plot'

export type Case = {
  id: string
  rule: string // what the design should do
  signals: Signal[]
  failed: number // the first cycle that breaks the rule
  why: string
  bad: string
  good: string
}

const bit = (name: string, values: string): Signal => ({ name, bit: true, values: [...values] })
const bus = (name: string, values: string): Signal => ({ name, values: values.split(' ') })

// A combinational loop has no case: simulated time stops, so there is no waveform to read.
export const cases: Case[] = [
  {
    id: 'handshake',
    rule: 'Once valid is high, it stays high until a cycle where ready is high too.',
    signals: [bit('valid', '011100110010'), bit('ready', '000100000010'), bus('data', '- A1 A1 A1 - - B2 B2 - - C3 -')],
    failed: 8,
    why: 'B2 was offered in cycles 6 and 7, but valid fell before ready came. B2 is lost.',
    bad: 'valid <= has_data && !timeout;',
    good: 'if (!valid || ready) valid <= has_data;',
  },
  {
    id: 'truncation',
    rule: 'sum is always a + b. All values are in hex.',
    signals: [bus('a', '14 14 3C 50 7F 7F C8 C8 10 10'), bus('b', '05 22 22 60 60 80 80 10 10 01'), bus('sum', '19 36 5E B0 DF FF 48 D8 20 11')],
    failed: 6,
    why: 'C8 + 80 is 148, which needs 9 bits. The carry is dropped and 48 is left.',
    bad: 'logic [7:0] sum;',
    good: 'logic [8:0] sum;',
  },
  {
    id: 'fifo',
    rule: 'The FIFO holds 4 entries, so full is high whenever count is 4.',
    signals: [bit('wr_en', '1101111100'), bit('rd_en', '0010000000'), bus('count', '0 1 2 1 2 3 4 5 5 5'), bit('full', '0000000111')],
    failed: 6,
    why: 'count reaches 4 but full stays low, so the next write lands on data nobody has read.',
    bad: 'assign full = (count > DEPTH);',
    good: 'assign full = (count == DEPTH);',
  },
  {
    id: 'latch',
    rule: 'y follows a, b or c when sel is 0, 1 or 2. When sel is 3, y is 00.',
    signals: [bus('sel', '0 0 1 2 1 3 3 0 2 2'), bus('y', '1A 1A 2B 3C 2B 2B 2B 1A 3C 3C')],
    failed: 5,
    why: 'Nothing assigns y when sel is 3, so it remembers 2B. Combinational logic should have no memory.',
    bad: "always_comb\n  case (sel) 0: y = a; 1: y = b; 2: y = c; endcase",
    good: "always_comb begin\n  y = '0;\n  case (sel) 0: y = a; 1: y = b; 2: y = c; endcase\nend",
  },
  {
    id: 'race',
    rule: 'q1 is d one clock later, and q2 is q1 one clock later.',
    signals: [bit('d', '0011100110'), bit('q1', '0001110011'), bit('q2', '0001110011')],
    failed: 3,
    why: 'q2 rises in the same cycle as q1. The first block updated q1 before the second one read it.',
    bad: 'always_ff @(posedge clk) q1 = d;\nalways_ff @(posedge clk) q2 = q1;',
    good: 'always_ff @(posedge clk) q1 <= d;\nalways_ff @(posedge clk) q2 <= q1;',
  },
  {
    id: 'cdc',
    rule: 'seen_a and seen_b both sample req, which comes from another clock. They always match.',
    signals: [bit('req', '0011100001'), bit('seen_a', '0001110000'), bit('seen_b', '0000110000')],
    failed: 3,
    why: 'req changed close to the clock edge. One flop caught the new value and the other caught the old one.',
    bad: 'always_ff @(posedge clk) begin\n  seen_a <= req;\n  seen_b <= req;\nend',
    good: 'always_ff @(posedge clk) {synced, meta} <= {meta, req};\nassign seen_a = synced;\nassign seen_b = synced;',
  },
  {
    id: 'xprop',
    rule: 'Every signal has a known value once rst_n is high.',
    signals: [bit('rst_n', '0001111111'), bit('busy', 'xxxxx01100'), bit('grant', '1111110011')],
    failed: 3,
    why: 'busy was never reset, so it is still unknown. The if treats x as false, and grant looks fine.',
    bad: 'if (busy) grant = 0;\nelse      grant = 1; // also taken when busy is x',
    good: 'always_ff @(posedge clk or negedge rst_n)\n  if (!rst_n) busy <= 0;\n  else        busy <= busy_next;',
  },
]
