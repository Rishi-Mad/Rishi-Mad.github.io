import { useEffect, useState, type MouseEvent } from 'react'
import { appIds, apps, type AppId } from '../apps/registry'
import { bugs } from '../bugs'
import type { Sky } from '../meadow/scene'
import type { Win } from './windows'

export type Look = 'home' | 'meadow' | 'garden'

const LOOKS: [Look, string][] = [
  ['home', 'Home'],
  ['meadow', 'Meadow'],
  ['garden', 'Garden'],
]
const NEXT_SKY: Record<Sky, Sky> = { day: 'dusk', dusk: 'night', night: 'day' }

function useClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])
  return now
}

type Props = {
  look: Look
  sky: Sky
  setSky: (sky: Sky) => void
  caught: number
  minimized: Win<AppId>[]
  open: (id: AppId) => void
  toggleMenu: (event: MouseEvent) => void
}

/** Square tiles down the right edge, after Window Maker's dock. Minimized windows join the end. */
export function Dock({ look, sky, setSky, caught, minimized, open, toggleMenu }: Props) {
  const now = useClock()
  return (
    <aside className="dock" aria-label="Dock">
      <button onClick={toggleMenu} aria-haspopup="menu">
        <span className="burger" />
        Menu
      </button>
      <div className="clock">
        <time>{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}</time>
        {now.toLocaleDateString([], { month: 'short', day: 'numeric' })}
      </div>
      <button className="sky" onClick={() => setSky(NEXT_SKY[sky])} aria-label={`Sky: ${sky}. Change to ${NEXT_SKY[sky]}`}>
        <span className={`orb ${sky}`} />
        {sky}
      </button>
      <button className="caught" onClick={() => open('bugs')} aria-label={`${caught} of ${bugs.length} bugs caught. Open the bug jar`}>
        <span className="meter">
          {bugs.map((bug, i) => (
            <i key={bug.id} className={i < caught ? 'on' : ''} />
          ))}
        </span>
        {caught}/{bugs.length} bugs
      </button>
      {LOOKS.filter(([id]) => id !== look).map(([id, name]) => (
        <a key={id} href={`#${id}`}>
          <span className={`swatch ${id}`} />
          {name}
        </a>
      ))}
      <a href="#quick">
        <span className="page" />
        Facts
      </a>
      {minimized.map(({ id }) => (
        <button key={id} onClick={() => open(id)} aria-label={`Restore ${apps[id].title}`}>
          <img src={apps[id].icon} alt="" />
        </button>
      ))}
    </aside>
  )
}

export function Menu({ x, y, open, close }: { x: number; y: number; open: (id: AppId) => void; close: () => void }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && close()
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [close])

  return (
    <div className="scrim" onPointerDown={close} onContextMenu={(event) => event.preventDefault()}>
      <ul className="menu" role="menu" style={{ left: x, top: y }} onPointerDown={(event) => event.stopPropagation()}>
        {appIds.map((id, i) => (
          <li key={id} role="none">
            <button
              role="menuitem"
              autoFocus={i === 0}
              onClick={() => {
                close()
                open(id)
              }}
            >
              <img src={apps[id].icon} alt="" />
              {apps[id].title}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
