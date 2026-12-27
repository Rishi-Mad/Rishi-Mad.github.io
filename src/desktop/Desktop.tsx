import { useCallback, useEffect, useReducer, useState } from 'react'
import { appIds, apps, isApp, type AppId } from '../apps/registry'
import { bugs } from '../bugs'
import { Meadow } from '../meadow/Meadow'
import type { Sky } from '../meadow/scene'
import { Dock, Menu, type Look } from './Dock'
import { Home } from './Home'
import { Window } from './Window'
import { focused, reduce, type Action, type Win } from './windows'

const MENU = { w: 190, h: 410 }

/** The sky matches the visitor's clock until they change it. */
function skyNow(): Sky {
  const hour = new Date().getHours()
  if (hour >= 8 && hour < 16) return 'day'
  return hour >= 6 && hour < 21 ? 'dusk' : 'night'
}

function savedBugs(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem('bugs') ?? '[]')
    return bugs.map((b) => b.id).filter((id) => Array.isArray(saved) && saved.includes(id))
  } catch {
    return [] // storage is blocked or damaged: start with an empty jar
  }
}

/** Centers a window, then steps each one down and right so none hides another. */
function placeFor(id: AppId, index: number) {
  const { w, h } = apps[id]
  const width = Math.min(w, innerWidth - 24)
  const height = Math.min(h, innerHeight - 60)
  const step = (index % 6) * 26
  return {
    x: Math.max(8, Math.min((innerWidth - width) / 2 + step, innerWidth - width - 8)),
    y: Math.max(8, Math.min((innerHeight - height) / 2.6 + step, innerHeight - height - 8)),
    w: width,
    h: height,
  }
}

/** The home page starts empty, unless the address names an app. */
const start = (look: Look): Win<AppId>[] => {
  const asked = location.hash.slice(1)
  if (look === 'home' && !isApp(asked)) return []
  const id = isApp(asked) ? asked : 'about'
  return reduce([], { type: 'open', id, rect: placeFor(id, 0) })
}

export function Desktop({ look }: { look: Look }) {
  const [wins, dispatch] = useReducer(reduce as (w: Win<AppId>[], a: Action<AppId>) => Win<AppId>[], look, start)
  const [sky, setSky] = useState(skyNow)
  const [caught, setCaught] = useState(savedBugs)
  const [prey, setPrey] = useState('handshake')
  const [toast, setToast] = useState('')
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null)

  const open = (id: AppId) => {
    document.querySelector('.scene')?.scrollTo({ top: 0 }) // windows live on the surface
    dispatch({ type: 'open', id, rect: placeFor(id, wins.length) })
  }
  const hunt = (bug: string) => {
    setPrey(bug)
    open('hunt')
  }
  const closeMenu = useCallback(() => setMenu(null), [])
  const openMenu = (x: number, y: number) =>
    setMenu({ x: Math.max(4, Math.min(x, innerWidth - MENU.w - 4)), y: Math.max(4, Math.min(y, innerHeight - MENU.h - 4)) })

  const catchBug = (id: string) => {
    const bug = bugs.find((b) => b.id === id)!
    if (caught.includes(id)) return setToast(`${bug.name}, again. That one has a test already.`)
    const now = [...caught, id]
    setCaught(now)
    setToast(now.length === bugs.length ? 'Every bug caught. Coverage closed.' : `Caught: ${bug.name}. It’s in the bug jar.`)
    try {
      localStorage.setItem('bugs', JSON.stringify(now))
    } catch {
      // storage is blocked: the jar lasts until the page closes
    }
  }

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 3500)
    return () => clearTimeout(timer)
  }, [toast])

  const active = focused(wins)

  return (
    <main
      className={look === 'meadow' ? undefined : `soft ${look}`}
      onContextMenu={(event) => {
        if ((event.target as Element).closest('.window')) return
        event.preventDefault()
        openMenu(event.clientX, event.clientY)
      }}
    >
      {look === 'home' ? (
        <Home />
      ) : (
        <Meadow garden={look === 'garden'} sky={sky} caught={caught} onCatch={catchBug} onChip={() => open('layout')} />
      )}
      <nav className="icons" aria-label="Desktop">
        {appIds.map((id) => (
          <button key={id} onClick={() => open(id)}>
            <img src={apps[id].icon} alt="" data-perch />
            <span>{apps[id].title}</span>
          </button>
        ))}
      </nav>
      {/* Rendered in a fixed order, with z-index for stacking, so raising a window never reloads it. */}
      {appIds.map((id) => {
        const depth = wins.findIndex((w) => w.id === id)
        if (depth < 0) return null
        return (
          <div key={id} className="layer" style={{ zIndex: depth + 1 }} hidden={wins[depth].minimized}>
            <Window win={wins[depth]} title={apps[id].title} active={id === active} dispatch={dispatch}>
              {apps[id].render({ open, caught, prey, hunt })}
            </Window>
          </div>
        )
      })}
      <Dock
        look={look}
        sky={sky}
        setSky={setSky}
        caught={caught.length}
        minimized={wins.filter((w) => w.minimized)}
        open={open}
        toggleMenu={(event) => {
          const box = event.currentTarget.getBoundingClientRect()
          openMenu(box.left - MENU.w - 4, box.top)
        }}
      />
      {menu && <Menu {...menu} open={open} close={closeMenu} />}
      <p className="toast" role="status">
        {toast}
      </p>
    </main>
  )
}
