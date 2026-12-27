import { useEffect, useRef } from 'react'
import { bugs, type Bug } from '../bugs'
import { drawButterfly } from '../meadow/butterfly'
import { cases } from './cases'

function Specimen({ bug }: { bug: Bug }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => drawButterfly(ref.current!.getContext('2d')!, bug, 0, 6, 9), [bug])
  return <canvas ref={ref} width={13} height={10} aria-hidden="true" />
}

export function BugJar({ caught, hunt }: { caught: string[]; hunt: (bug: string) => void }) {
  return (
    <div className="jar">
      <p>
        In 1947, engineers on the Harvard Mark II found a moth in a relay and taped it into the logbook. The butterflies in the
        meadow and the garden are bugs too. Click one to catch it.
      </p>
      <p>
        <strong>
          {caught.length} of {bugs.length} caught.
        </strong>{' '}
        {caught.length === bugs.length && 'Coverage closed. Ship it.'}
      </p>
      <ul>
        {bugs.map((bug) =>
          caught.includes(bug.id) ? (
            <li key={bug.id}>
              <Specimen bug={bug} />
              <div>
                <h2>{bug.name}</h2>
                <p>{bug.what}</p>
                <p className="quiet">{bug.caughtBy}</p>
                {cases.some((c) => c.id === bug.id) && <button onClick={() => hunt(bug.id)}>Find it in a waveform</button>}
              </div>
            </li>
          ) : (
            <li key={bug.id} className="loose">
              <Specimen bug={{ ...bug, wings: ['#8a8ba3', '#c3c6d4'] }} />
              <div>
                <h2>Still loose</h2>
              </div>
            </li>
          ),
        )}
      </ul>
    </div>
  )
}
