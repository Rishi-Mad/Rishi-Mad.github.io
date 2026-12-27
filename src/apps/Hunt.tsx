import { useState } from 'react'
import { bugs } from '../bugs'
import { cases, type Case } from './cases'
import { CELL, NAMES, Plot } from './Plot'

/** The right answer and the next three bugs, in the order the jar lists them. */
function choicesFor(id: string) {
  const at = bugs.findIndex((b) => b.id === id)
  const near = [0, 1, 3, 5].map((step) => (at + step) % bugs.length)
  return bugs.filter((_, i) => near.includes(i))
}

function Round({ puzzle, next }: { puzzle: Case; next: () => void }) {
  const [cycle, setCycle] = useState<number>()
  const [wrong, setWrong] = useState<string[]>([])
  const [solved, setSolved] = useState(false)
  const bug = bugs.find((b) => b.id === puzzle.id)!
  const cycles = puzzle.signals[0].values.length
  const found = cycle === puzzle.failed

  const hint =
    cycle === undefined
      ? 'Click the first cycle that breaks the rule.'
      : found
        ? `Yes, it breaks in cycle ${cycle}. Which bug is it?`
        : `Cycle ${cycle} ${cycle < puzzle.failed ? 'is fine. Look later.' : 'is too late. It broke earlier.'}`

  return (
    <>
      <p>
        <strong>The rule:</strong> {puzzle.rule}
      </p>
      <div className="plot">
        <div style={{ width: NAMES + cycles * CELL }}>
          <Plot signals={puzzle.signals} failed={found ? cycle : undefined} label="Broken waveform" />
          <div className="cycles" style={{ marginLeft: NAMES, gridTemplateColumns: `repeat(${cycles}, ${CELL}px)` }}>
            {puzzle.signals[0].values.map((_, i) => (
              <button
                key={i}
                aria-label={`Cycle ${i}: ${puzzle.signals.map((s) => `${s.name} ${s.values[i]}`).join(', ')}`}
                aria-pressed={i === cycle}
                disabled={found}
                onClick={() => setCycle(i)}
              >
                {i}
              </button>
            ))}
          </div>
        </div>
      </div>
      <p role="status" className={cycle !== undefined && !found ? 'verdict failed' : 'verdict'}>
        {solved ? `${bug.name}. ${puzzle.why}` : hint}
      </p>
      {found && !solved && (
        <div className="controls">
          {choicesFor(puzzle.id).map(({ id, name }) => (
            <button key={id} disabled={wrong.includes(id)} onClick={() => (id === puzzle.id ? setSolved(true) : setWrong([...wrong, id]))}>
              {name}
            </button>
          ))}
        </div>
      )}
      {solved && (
        <>
          <pre className="rtl">
            <mark>Bug</mark> {'\n'}
            {puzzle.bad}
            {'\n\n'}
            <mark className="fixed">Fix</mark> {'\n'}
            {puzzle.good}
          </pre>
          <p>
            <strong>What catches it:</strong> {bug.caughtBy}
          </p>
          <div className="controls">
            <button onClick={next}>Next bug</button>
          </div>
        </>
      )}
    </>
  )
}

/** Starts on the bug the visitor picked in the jar. */
export function Hunt({ first }: { first: string }) {
  const [at, setAt] = useState(cases.findIndex((c) => c.id === first))
  return (
    <div className="waves hunt">
      <p>
        Bug {at + 1} of {cases.length}. The waveform below comes from broken RTL. Find where it goes wrong, then name the bug.
      </p>
      <Round key={at} puzzle={cases[at]} next={() => setAt((at + 1) % cases.length)} />
    </div>
  )
}
