// What you find by scrolling down: the wires leave the silicon through vias, cross a board and end at one chip.
import { disc, rect, type Ctx, type Net } from './pixels'

export type Descent = ReturnType<typeof planDescent>

/** Heights and sizes below the gates, in scene pixels. */
export function planDescent(w: number, gates: number) {
  const size = Math.min(130, Math.round(w * 0.55))
  const bumps = gates + 46
  const chip = { x: Math.round((w - size) / 2), y: bumps + 74, size }
  return { gates, bumps, chip, height: chip.y + size + 64 }
}

/** Picks gates to bring down, far enough apart that their traces never touch. */
function pickGates(nets: Net[], w: number) {
  const picked: number[] = []
  for (const x of nets.flatMap((net) => [net[0].x, net[net.length - 1].x]).sort((a, b) => a - b))
    if (x > 4 && x < w - 6 && x - (picked.at(-1) ?? -20) >= 13) picked.push(x)
  return picked
}

function paintPackage(ctx: Ctx, { x, y, size }: Descent['chip']) {
  rect(ctx, '#0f2e2b', x + 5, y + 5, size, size)
  rect(ctx, '#1a1726', x, y, size, size)
  rect(ctx, '#4b4a63', x, y, size, 2)
  rect(ctx, '#4b4a63', x, y, 2, size)
  disc(ctx, '#4b4a63', x + 9, y + 9, 2)

  const inset = Math.round(size * 0.2)
  const die = size - inset * 2
  rect(ctx, '#8a8ba3', x + inset - 2, y + inset - 2, die + 4, die + 4)
  rect(ctx, '#211c42', x + inset, y + inset, die, die)
  // A floorplan: striped blocks are memories, plain ones are logic.
  const blocks: [number, number, number, number, string, string?][] = [
    [0.04, 0.04, 0.44, 0.28, '#d9803f', '#f7b96b'],
    [0.04, 0.36, 0.44, 0.28, '#d9803f', '#f7b96b'],
    [0.52, 0.04, 0.44, 0.6, '#2a48e0'],
    [0.04, 0.68, 0.24, 0.28, '#c25f93'],
    [0.32, 0.68, 0.3, 0.28, '#3f9d5a'],
    [0.66, 0.68, 0.3, 0.28, '#7a55c7', '#b79af0'],
  ]
  for (const [bx, by, bw, bh, color, stripe] of blocks) {
    const [left, top, width, height] = [x + inset + bx * die, y + inset + by * die, bw * die, bh * die]
    rect(ctx, color, left, top, width, height)
    if (stripe) for (let row = 1; row < height - 1; row += 3) rect(ctx, stripe, left + 1, top + row, width - 2, 1)
  }
}

/** Paints everything under the gates and returns the new wires, so pulses can run along them. */
export function paintDescent(ctx: Ctx, w: number, { gates, bumps, chip, height }: Descent, nets: Net[]): Net[] {
  rect(ctx, '#16403b', 0, bumps, w, height - bumps)
  rect(ctx, '#1f5a50', 0, bumps, w, 2)
  for (let y = bumps + 12; y < height; y += 16) for (let x = 8 + (y % 32) / 4; x < w; x += 24) rect(ctx, '#1f5a50', x, y, 2, 2)

  const sources = pickGates(nets, w)
  const left = sources.filter((x) => x < chip.x - 10)
  const right = sources.filter((x) => x > chip.x + chip.size + 10)
  const middle = sources.slice(left.length, sources.length - right.length)
  const pin = (count: number, i: number) => Math.round(((i + 0.5) / count) * chip.size)

  // Outer wires always turn lower than inner ones, which is what keeps them from crossing.
  const routes: Net[] = [
    ...left.map((x, i) => {
      const y = chip.y + pin(left.length, left.length - 1 - i)
      return [{ x, y: gates }, { x, y }, { x: chip.x - 2, y }]
    }),
    ...middle.map((x, i) => {
      const y = bumps + 16 + Math.round(Math.abs(i - (middle.length - 1) / 2)) * 7
      const to = chip.x + pin(middle.length, i)
      return [{ x, y: gates }, { x, y }, { x: to, y }, { x: to, y: chip.y - 2 }]
    }),
    ...right.map((x, i) => {
      const y = chip.y + pin(right.length, i)
      return [{ x, y: gates }, { x, y }, { x: chip.x + chip.size, y }]
    }),
  ]

  paintPackage(ctx, chip)
  for (const route of routes) {
    route.slice(1).forEach((to, i) => {
      const from = route[i]
      const [x, y] = [Math.min(from.x, to.x), Math.min(from.y, to.y)]
      rect(ctx, '#d9803f', x, y, Math.abs(to.x - from.x) + 2, Math.abs(to.y - from.y) + 2)
    })
    const [{ x }] = route
    const end = route[route.length - 1]
    rect(ctx, '#8a8ba3', x, gates + 4, 2, bumps - gates - 4)
    disc(ctx, '#c3c6d4', x, bumps, 3)
    rect(ctx, '#f8f8f5', x - 1, bumps - 2, 2, 1)
    rect(ctx, '#c3c6d4', end.x - 3, end.y - 1, 7, 4)
  }
  for (let i = 0; i < 12; i++) rect(ctx, '#c3c6d4', chip.x + pin(12, i) - 1, chip.y + chip.size - 1, 4, 6)
  return routes
}
