import type { ReactNode } from 'react'

export const NAMES = 100 // width of the signal name column
export const CELL = 34 // width of one clock cycle
const ROW = 27
const HIGH = 6
const LOW = 20

/** One value per cycle. A bit is '0', '1' or 'x'; anything else is drawn as a bus. */
export type Signal = { name: string; bit?: boolean; values: string[] }

const clockPath = (cells: number) =>
  Array.from({ length: cells }, (_, i) => `M${i * CELL} ${LOW}V${HIGH}h${CELL / 2}V${LOW}h${CELL / 2}`).join('')

/** Joins neighbouring cycles that hold the same value into one segment. */
function segmentsOf(values: string[]) {
  const segments: { value: string; from: number; to: number }[] = []
  values.forEach((value, i) => {
    const last = segments.at(-1)
    if (last?.value === value) last.to = i + 1
    else segments.push({ value, from: i, to: i + 1 })
  })
  return segments
}

const boxPath = (from: number, to: number) => {
  const [a, b, mid] = [from * CELL, to * CELL, (HIGH + LOW) / 2]
  return `M${a} ${mid}l3 ${HIGH - mid}H${b - 3}L${b} ${mid}l-3 ${LOW - mid}H${a + 3}z`
}

function Trace({ values, bit }: Signal) {
  if (bit && !values.includes('x')) {
    const path = values.map((v, i) => `${i ? 'L' : 'M'}${i * CELL} ${v === '1' ? HIGH : LOW}h${CELL}`).join('')
    return <path className="bit" d={path} />
  }
  return segmentsOf(values).map(({ value, from, to }) => (
    <g key={from} className={value === 'x' ? 'unknown' : 'bus'}>
      <path d={boxPath(from, to)} />
      <text x={((from + to) / 2) * CELL} y={17}>
        {value}
      </text>
    </g>
  ))
}

type Props = { signals: Signal[]; failed?: number; label: string; children?: ReactNode }

/** A waveform with a clock on top. Children are drawn over it, one CELL per cycle. */
export function Plot({ signals, failed, label, children }: Props) {
  const cycles = signals[0].values.length
  const height = (signals.length + 1) * ROW
  return (
    <svg height={height} role="group" aria-label={label}>
      {['clk', ...signals.map((s) => s.name)].map((name, row) => (
        <text key={name} x={10} y={row * ROW + 18} className="name">
          {name}
        </text>
      ))}
      <g transform={`translate(${NAMES} 0)`}>
        {failed !== undefined && <rect className="failure" x={failed * CELL} width={CELL} height={height} />}
        <path className="clk" d={clockPath(cycles)} />
        {signals.map((signal, i) => (
          <g key={signal.name} transform={`translate(0 ${(i + 1) * ROW})`}>
            <Trace {...signal} />
          </g>
        ))}
        {children}
      </g>
    </svg>
  )
}
