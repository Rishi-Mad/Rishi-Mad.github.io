import type { Bug } from '../bugs'

// Wings open, half open, and folded up seen from the side. a and b are the two wing colours, k is the body.
const FRAMES = [
  ['aa.......aa', 'abaa...aaba', 'abbaakaabba', '.abbakabba.', '..aaakaaa..', '.abaakaaba.', '.aba.k.aba.', '..a.....a..'],
  ['aa...aa', 'aba.aba', 'abakaba', 'abakaba', '.aakaa.', '.abkba.', '.a.k.a.'],
  ['aa.....', 'aba....', 'abba..k', 'abbba.k', '.abbak.', '.aabk..', '..kk...'],
]

export function drawButterfly(ctx: CanvasRenderingContext2D, bug: Bug, frame: number, x: number, y: number) {
  const rows = FRAMES[frame]
  const colors: Record<string, string> = { a: bug.wings[0], b: bug.wings[1], k: '#1a1726' }
  rows.forEach((row, j) =>
    [...row].forEach((cell, i) => {
      if (cell === '.') return
      ctx.fillStyle = colors[cell]
      ctx.fillRect(Math.round(x) - (row.length >> 1) + i, Math.round(y) - rows.length + j, 1, 1)
    }),
  )
}

/** Something a butterfly can sit on. at() returns null when the perch has gone. */
export type Perch = { at: () => { x: number; y: number } | null }

export class Butterfly {
  bug: Bug
  x: number
  y: number
  private vx = 0
  private vy = 0
  private clock = Math.random() * 10
  private rest = 0
  private perch: Perch

  constructor(bug: Bug, x: number, y: number, perch: Perch) {
    this.bug = bug
    this.x = x
    this.y = y
    this.perch = perch
  }

  /** Flies to the perch, rests there a while, then asks for a new one. */
  step(dt: number, nextPerch: () => Perch) {
    this.clock += dt
    const spot = this.perch.at()
    const resting = this.rest > 0 && spot !== null && Math.hypot(spot.x - this.x, spot.y - this.y) < 3
    if (resting) {
      this.rest -= dt
      if (this.rest <= 0) this.perch = nextPerch()
      return
    }
    this.rest = 0
    if (!spot) {
      this.perch = nextPerch()
      return
    }
    const dx = spot.x - this.x
    const dy = spot.y - this.y
    const distance = Math.hypot(dx, dy)
    if (distance < 2) {
      Object.assign(this, spot)
      this.rest = 3 + Math.random() * 6
      return
    }
    // Steer towards the perch, with less wobble the closer it gets.
    const wobble = Math.min(1, distance / 40)
    const speed = 12 + 22 * wobble
    this.vx += ((dx / distance) * speed + Math.sin(this.clock * 2.3) * 24 * wobble - this.vx) * Math.min(1, dt * 3)
    this.vy += ((dy / distance) * speed + Math.sin(this.clock * 5.1) * 34 * wobble - this.vy) * Math.min(1, dt * 4)
    this.x += this.vx * dt
    this.y += this.vy * dt
  }

  draw(ctx: CanvasRenderingContext2D) {
    const frame = this.rest > 0 ? [2, 2, 1, 0][Math.floor(this.clock * 1.5) % 4] : Math.floor(this.clock * 12) % 2
    drawButterfly(ctx, this.bug, frame, this.x, this.y)
  }
}
