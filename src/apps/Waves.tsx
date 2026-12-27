import { useEffect, useRef, useState } from 'react'
import { clock, DEPTH, reset, type Cycle } from './fifo'
import { CELL, NAMES, Plot } from './Plot'

const TRAFFIC = {
  'Mostly writes': [0.85, 0.3],
  Balanced: [0.5, 0.5],
  'Mostly reads': [0.35, 0.85],
}
type Traffic = keyof typeof TRAFFIC

const hex = (value: number | null) => (value === null ? 'x' : value.toString(16).toUpperCase())
const bit = (value: boolean) => (value ? '1' : '0')

const signalsOf = (cycles: Cycle[]) => [
  { name: 'wr_en', bit: true, values: cycles.map((c) => bit(c.wrEn)) },
  { name: 'wr_data', values: cycles.map((c) => hex(c.wrData)) },
  { name: 'full', bit: true, values: cycles.map((c) => bit(c.full)) },
  { name: 'rd_en', bit: true, values: cycles.map((c) => bit(c.rdEn)) },
  { name: 'rd_data', values: cycles.map((c) => hex(c.rdData)) },
  { name: 'empty', bit: true, values: cycles.map((c) => bit(c.empty)) },
  { name: 'count', values: cycles.map((c) => String(c.count)) },
]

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
        <Plot
          signals={signalsOf(shown)}
          failed={failure ? shown.length - 1 : undefined}
          label={`FIFO waveform. ${shown.at(-1)?.count ?? 0} of ${DEPTH} entries in use.`}
        />
      </div>
      <p role="status" className={failure ? 'verdict failed' : 'verdict'}>
        {failure ? `Error at ${sim.time} ns: ${failure}.` : `${sim.time} ns, no failures.`}
      </p>
    </div>
  )
}
