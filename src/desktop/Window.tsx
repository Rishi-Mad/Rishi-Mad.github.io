import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react'
import type { Action, Win } from './windows'
import type { AppId } from '../apps/registry'

type Props = { win: Win<AppId>; title: string; active: boolean; dispatch: (action: Action<AppId>) => void; children: ReactNode }

export function Window({ win, title, active, dispatch, children }: Props) {
  const { id } = win
  const ref = useRef<HTMLElement>(null)

  // Focus the window as it opens, unless something inside (the terminal prompt) already took focus.
  useEffect(() => {
    if (!ref.current?.contains(document.activeElement)) ref.current?.focus({ preventScroll: true })
  }, [])

  /** Follows the pointer until release, handing over how far it has moved. */
  const drag = (event: PointerEvent, move: (dx: number, dy: number) => Partial<Win>) => {
    if (event.button !== 0 || (event.target as Element).closest('button')) return
    const handle = event.currentTarget as HTMLElement
    const { clientX, clientY, pointerId } = event
    const follow = (e: globalThis.PointerEvent) =>
      dispatch({ type: 'place', id, rect: move(e.clientX - clientX, e.clientY - clientY) })
    handle.setPointerCapture(pointerId)
    handle.addEventListener('pointermove', follow)
    handle.addEventListener('lostpointercapture', () => handle.removeEventListener('pointermove', follow), { once: true })
  }

  return (
    <section
      ref={ref}
      tabIndex={-1}
      data-perch
      aria-label={title}
      className={`window ${active ? 'active' : ''} ${win.shaded ? 'shaded' : ''}`}
      style={{ left: win.x, top: win.y, width: win.w, height: win.h }}
      onPointerDown={() => active || dispatch({ type: 'focus', id })}
    >
      <header
        onPointerDown={(e) => drag(e, (dx, dy) => ({ x: win.x + dx, y: win.y + dy }))}
        onDoubleClick={() => dispatch({ type: 'shade', id })}
      >
        <button className="min" aria-label={`Minimize ${title}`} onClick={() => dispatch({ type: 'minimize', id })} />
        <h1>{title}</h1>
        <button className="close" aria-label={`Close ${title}`} onClick={() => dispatch({ type: 'close', id })} />
      </header>
      <div className="content">{children}</div>
      <footer>
        <i onPointerDown={(e) => drag(e, (dx, dy) => ({ x: win.x + dx, w: win.w - dx, h: win.h + dy }))} />
        <i onPointerDown={(e) => drag(e, (_, dy) => ({ h: win.h + dy }))} />
        <i onPointerDown={(e) => drag(e, (dx, dy) => ({ w: win.w + dx, h: win.h + dy }))} />
      </footer>
    </section>
  )
}
