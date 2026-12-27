import { person } from '../content'
import pc from '../icons/pc.png'
import type { AppId } from './registry'

export function About({ open }: { open: (id: AppId) => void }) {
  return (
    <div className="about">
      <header>
        <div>
          <h1>{person.name}</h1>
          <p className="headline">{person.headline}</p>
        </div>
        <img src={pc} alt="An old beige desktop computer with a blue screen" />
      </header>
      <p>{person.intro}</p>
      <dl>
        {person.facts.map(([term, detail]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{detail}</dd>
          </div>
        ))}
      </dl>
      <nav aria-label="Start here">
        <button onClick={() => open('silicon')}>See the silicon projects</button>
        <button onClick={() => open('waves')}>Break a FIFO</button>
        <button onClick={() => open('contact')}>Contact me</button>
        <a href="#quick">Just the facts</a>
      </nav>
    </div>
  )
}
