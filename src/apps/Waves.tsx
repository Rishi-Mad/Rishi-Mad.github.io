import { useEffect, useRef, useState } from 'react'
import { clock, DEPTH, reset, type Cycle } from './fifo'

const TRAFFIC = {
  'Mostly writes': [0.85, 0.3],
  Balanced: [0.5, 0.5],
  'Mostly reads': [0.35, 0.85],
}
type Traffic = keyof typeof TRAFFIC

const NAMES = 100 // width of the signal name column
const CELL = 34 // width of one clock cycle
const ROW = 27
const HIGH = 6
const LOW = 20

const hex = (value: number | null) => (value === null ? 'x' : value.toString(16).toUpperCase())
const bit = (name: string, read: (c: Cycle) => boolean) => ({ name, kind: 'bit' as const, read })
const bus = (name: string, read: (c: Cycle) => string) => ({ name, kind: 'bus' as const, read })

const SIGNALS = [
  bit('wr_en', (c) => c.wrEn),
  bus('wr_data', (c) => hex(c.wrData)),
  bit('full', (c) => c.full),
  bit('rd_en', (c) => c.rdEn),
  bus('rd_data', (c) => hex(c.rdData)),
  bit('empty', (c) => c.empty),
  bus('count', (c) => String(c.count)),
]

const clockPath = (cells: number) =>
  Array.from({ length: cells }, (_, i) => `M${i * CELL} ${LOW}V${HIGH}h${CELL / 2}V${LOW}h${CELL / 2}`).join('')

const bitPath = (cycles: Cycle[], read: (c: Cycle) => boolean) =>
  cycles.map((c, i) => `${i ? 'L' : 'M'}${i * CELL} ${read(c) ? HIGH : LOW}h${CELL}`).join('')

/** Joins neighbouring cycles that hold the same value into one labelled segment. */
function busSegments(cycles: Cycle[], read: (c: Cycle) => string) {
  const segments: { value: string; from: number; to: number }[] = []
  cycles.forEach((cycle, i) => {
    const value = read(cycle)
    const last = segments.at(-1)
    if (last?.value === value) last.to = i + 1
    else segments.push({ value, from: i, to: i + 1 })
  })
  return segments
}

const segmentPath = (from: number, to: number) => {
  const [a, b, mid] = [from * CELL, to * CELL, (HIGH + LOW) / 2]
  return `M${a} ${mid}l3 ${HIGH - mid}H${b - 3}L${b} ${mid}l-3 ${LOW - mid}H${a + 3}z`
}

const blank = () => ({ fifo: reset(), cycles: [] as Cycle[], time: 0 })

export function Waves() {
  const [sim, setSim] = useState(blank)
  const [running, setRunning] = useState(true)
  const [buggy, setBuggy] = useState(false)
  const [traffic, setTraffic] = useState<Traffic>('Mostly writes')
  const [cells, setCells] = useState(16)
  const plot = useRef<HTMLDivElement>(null)
  const failure = sim.cycles.at(-1)?.failure

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setCells(Math.max(5, Math.floor((entry.contentRect.width - NAMES) / CELL))))
    observer.observe(plot.current!)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!running || failure) return
    const timer = setInterval(() => {
      const [write, read] = TRAFFIC[traffic].map((chance) => Math.random() < chance)
      setSim((s) => {
        const [fifo, cycle] = clock(s.fifo, write, read, buggy)
        return { fifo, cycles: [...s.cycles.slice(-60), cycle], time: s.time + 10 }
      })
    }, 450)
    return () => clearInterval(timer)
  }, [running, failure, traffic, buggy])

  const restart = (withBug: boolean) => {
    setBuggy(withBug)
    setSim(blank())
    setRunning(true)
  }

  const shown = sim.cycles.slice(-cells)
  const height = (SIGNALS.length + 1) * ROW

  return (
    <div className="waves">
      <p>
        This is a FIFO that holds {DEPTH} entries, simulated in your browser with random traffic. Plant the bug and watch the
        testbench catch it.
      </p>
      <div className="controls">
        <button onClick={() => (failure ? restart(buggy) : setRunning(!running))}>{failure ? 'Run again' : running ? 'Pause' : 'Run'}</button>
        <label>
          <input type="checkbox" checked={buggy} onChange={(event) => restart(event.target.checked)} />
          Plant the bug
        </label>
        <label>
          Traffic
          <select value={traffic} onChange={(event) => setTraffic(event.target.value as Traffic)}>
            {Object.keys(TRAFFIC).map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
      </div>
      <pre className="rtl">
        assign full = (count {buggy ? <mark>{'>'}</mark> : '=='} DEPTH);{buggy && '  // one entry too late'}
      </pre>
      <div className="plot" ref={plot}>
        <svg height={height} role="img" aria-label={`FIFO waveform. ${shown.at(-1)?.count ?? 0} of ${DEPTH} entries in use.`}>
          {['clk', ...SIGNALS.map((s) => s.name)].map((name, row) => (
            <text key={name} x={10} y={row * ROW + 18} className="name">
              {name}
            </text>
          ))}
          <g transform={`translate(${NAMES} 0)`}>
            {failure && <rect className="failure" x={(shown.length - 1) * CELL} width={CELL} height={height} />}
            <path className="clk" d={clockPath(shown.length)} />
            {SIGNALS.map((signal, i) => (
              <g key={signal.name} transform={`translate(0 ${(i + 1) * ROW})`}>
                {signal.kind === 'bit' ? (
                  <path className="bit" d={bitPath(shown, signal.read)} />
                ) : (
                  busSegments(shown, signal.read).map(({ value, from, to }) => (
                    <g key={from} className={value === 'x' ? 'unknown' : 'bus'}>
                      <path d={segmentPath(from, to)} />
                      <text x={((from + to) / 2) * CELL} y={17}>
                        {value}
                      </text>
                    </g>
                  ))
                )}
              </g>
            ))}
          </g>
        </svg>
      </div>
      <p role="status" className={failure ? 'verdict failed' : 'verdict'}>
        {failure ? `Error at ${sim.time} ns: ${failure}.` : `${sim.time} ns, no failures.`}
      </p>
    </div>
  )
}
