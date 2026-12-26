// Window manager state. The list is in stacking order: the last window is on top.

export type Win<Id extends string = string> = {
  id: Id
  x: number
  y: number
  w: number
  h: number
  minimized: boolean
  shaded: boolean
}

type Rect = Pick<Win, 'x' | 'y' | 'w' | 'h'>

export type Action<Id extends string> =
  | { type: 'open'; id: Id; rect: Rect }
  | { type: 'close' | 'focus' | 'minimize' | 'shade'; id: Id }
  | { type: 'place'; id: Id; rect: Partial<Rect> }

const MIN_W = 300
const MIN_H = 180

export function reduce<Id extends string>(wins: Win<Id>[], action: Action<Id>): Win<Id>[] {
  const win = wins.find((w) => w.id === action.id)
  const rest = wins.filter((w) => w.id !== action.id)
  if (!win) return action.type === 'open' ? [...wins, { id: action.id, ...action.rect, minimized: false, shaded: false }] : wins

  switch (action.type) {
    case 'open':
    case 'focus':
      return [...rest, { ...win, minimized: false }]
    case 'close':
      return rest
    case 'minimize':
      return [{ ...win, minimized: true }, ...rest]
    case 'shade':
      return [...rest, { ...win, shaded: !win.shaded }]
    case 'place': {
      const next = { ...win, ...action.rect }
      const placed = { ...next, y: Math.max(0, next.y), w: Math.max(MIN_W, next.w), h: Math.max(MIN_H, next.h) }
      return wins.map((w) => (w.id === win.id ? placed : w))
    }
  }
}

export const focused = <Id extends string>(wins: Win<Id>[]) => wins.findLast((w) => !w.minimized)?.id
