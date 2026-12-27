// Paints the wallpaper: a meadow growing on top of a chip, cut open so you can see the wiring.
// Everything is drawn in "scene pixels". Meadow.tsx scales them up.
import { paintDescent, planDescent } from './descent'
import { disc, rect, type Ctx, type Net, type Point } from './pixels'

export type Sky = 'day' | 'dusk' | 'night'
export type Scene = { ground: number; nets: Net[]; flowers: Point[] }

type Palette = {
  sky: string[]
  orb: string
  cloud: [string, string]
  hills: [string, string]
  grass: [string, string, string]
  blossom: [string, string, string]
}

const PALETTES: Record<Sky, Palette> = {
  day: {
    sky: ['#4f8fe6', '#6fa8f0', '#93c1f5', '#b9dbf8', '#dcedf5'],
    orb: '#fff4c2',
    cloud: ['#ffffff', '#c9dcf2'],
    hills: ['#7fb0c9', '#5b9a8f'],
    grass: ['#8fdb7e', '#54b365', '#2f8455'],
    blossom: ['#ffd3e2', '#f28fb5', '#c25f93'],
  },
  dusk: {
    sky: ['#3b2f78', '#6b4597', '#a9599f', '#e57f97', '#f9b48b', '#fcd9a0'],
    orb: '#ffe9b0',
    cloud: ['#f7a7a6', '#b5669f'],
    hills: ['#8f559a', '#583e80'],
    grass: ['#79c274', '#3f8f62', '#275f55'],
    blossom: ['#ffc3cf', '#ee86ab', '#a94c8c'],
  },
  night: {
    sky: ['#0f1033', '#161a48', '#1f2a62', '#2d3f7f', '#41599a'],
    orb: '#f3efd6',
    cloud: ['#4a5b9a', '#33417c'],
    hills: ['#27356f', '#1b2553'],
    grass: ['#3f8f72', '#27635f', '#1a4350'],
    blossom: ['#c79bd6', '#8f63b3', '#583d8a'],
  },
}

// 4x4 ordered dither, the classic way to blend two colours on a small palette.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

function randomFrom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
type Random = ReturnType<typeof randomFrom>

function paintSky(ctx: Ctx, w: number, ground: number, sky: Sky, random: Random) {
  const { sky: bands, orb } = PALETTES[sky]
  for (let y = 0; y < ground; y++) {
    const t = (y / ground) * (bands.length - 1)
    const band = Math.floor(t)
    const blend = (t - band - 0.35) / 0.3
    rect(ctx, bands[band], 0, y, w, 1)
    if (blend <= 0) continue
    for (let x = 0; x < w; x++) if (BAYER[(y % 4) * 4 + (x % 4)] / 16 < blend) rect(ctx, bands[band + 1], x, y, 1, 1)
  }
  if (sky === 'night')
    for (let i = 0; i < w / 4; i++) rect(ctx, random() > 0.8 ? '#ffffff' : '#8d9bd6', random() * w, random() * ground * 0.7, 1, 1)

  const [x, y, r] = sky === 'dusk' ? [w < 200 ? 0.4 : 0.19, 0.8, 26] : [0.62, 0.2, 13]
  disc(ctx, orb, Math.round(w * x), Math.round(ground * y), r)
  if (sky === 'night') disc(ctx, bands[1], Math.round(w * x) + 6, Math.round(ground * y) - 3, r - 2)
}

function paintHills(ctx: Ctx, w: number, ground: number, colors: [string, string]) {
  colors.forEach((color, i) => {
    for (let x = 0; x < w; x++) {
      const height = i === 0 ? 34 + 14 * Math.sin(x / 47) + 7 * Math.sin(x / 19 + 2) : 17 + 9 * Math.sin(x / 61 + 4) + 3 * Math.sin(x / 13)
      rect(ctx, color, x, ground - height, 1, height + 8) // reach under the uneven grass line
    }
  })
}

const surface = (ground: number, x: number) => Math.round(ground + 3 * Math.sin(x / 38 + 1) + 1.5 * Math.sin(x / 15))

function paintTree(ctx: Ctx, x: number, base: number, [light, mid, dark]: Palette['blossom'], random: Random) {
  for (let i = 0; i < 40; i++) {
    const lean = Math.round(Math.sin(i / 13) * 5)
    const half = i < 5 ? 5 - i / 2 : 2.5
    rect(ctx, '#3a2440', x + lean - half, base - i, half * 2, 1)
    rect(ctx, '#6d4256', x + lean - half, base - i, 1, 1)
  }
  for (let i = 0; i < 16; i++) {
    rect(ctx, '#3a2440', x + 4 + i, base - 26 - i * 0.7, 2, 2)
    rect(ctx, '#3a2440', x + 1 - i, base - 30 - i * 0.6, 2, 2)
  }
  const puffs = Array.from({ length: 26 }, () => {
    const angle = random() * Math.PI * 2
    const reach = Math.sqrt(random())
    return { x: Math.round(x + 3 + Math.cos(angle) * reach * 33), y: Math.round(base - 50 + Math.sin(angle) * reach * 16), r: 7 + Math.round(random() * 4) }
  }).sort((a, b) => a.y - b.y)
  for (const p of puffs) disc(ctx, dark, p.x, p.y + 3, p.r)
  for (const p of puffs) disc(ctx, mid, p.x, p.y, p.r)
  for (const p of puffs) {
    disc(ctx, light, p.x - 2, p.y - 3, Math.round(p.r * 0.5))
    for (let i = 0; i < 9; i++) rect(ctx, [light, mid, dark][i % 3], p.x + (random() - 0.5) * p.r * 2, p.y + (random() - 0.4) * p.r * 1.6, 2, 1)
  }
  for (let i = 0; i < 30; i++) rect(ctx, i % 2 ? light : mid, x + (random() - 0.5) * 84, base + random() * 6, 1, 1)
}

function paintGrass(ctx: Ctx, w: number, ground: number, [light, mid, dark]: Palette['grass'], random: Random): Point[] {
  for (let x = 0; x < w; x++) {
    const top = surface(ground, x)
    rect(ctx, mid, x, top, 1, ground + 18 - top)
    rect(ctx, light, x, top, 1, 2)
    if (random() > 0.55) rect(ctx, light, x, top - 1 - random() * 2, 1, 3)
    if (random() > 0.4) rect(ctx, dark, x, top + 4 + random() * 9, 1, 1 + random() * 3)
    rect(ctx, dark, x, ground + 14 + Math.round(random() * 2), 1, 5)
  }
  const petals = ['#f6f5ee', '#f28fb5', '#f6d44d', '#b79af0']
  return Array.from({ length: Math.round(w / 15) }, (_, i) => {
    const x = Math.round(((i + 0.2 + random() * 0.6) * w) / Math.round(w / 15))
    const y = surface(ground, x) - 3 - Math.round(random() * 4)
    rect(ctx, dark, x, y, 1, surface(ground, x) - y + 1)
    const petal = petals[Math.floor(random() * petals.length)]
    rect(ctx, petal, x - 1, y, 3, 1)
    rect(ctx, petal, x, y - 1, 1, 3)
    rect(ctx, petal === '#f6d44d' ? '#d9803f' : '#f6d44d', x, y, 1, 1)
    return { x, y: y - 1 }
  })
}

// Metal stack, top down. Odd layers run along the cut, so you see long wires.
// Even layers run towards you, so you only see their square ends. Lower layers are finer, as on a real chip.
const METAL = {
  m6: { y: 8, h: 9, color: '#d9803f', shine: '#f7b96b' },
  m5: { y: 24, h: 6, color: '#d9803f', shine: '#f7b96b' },
  m4: { y: 36, h: 5, color: '#c25f93', shine: '#f28fb5' },
  m3: { y: 47, h: 4, color: '#c25f93', shine: '#f28fb5' },
  m2: { y: 56, h: 3, color: '#7a55c7', shine: '#b79af0' },
  m1: { y: 64, h: 3, color: '#7a55c7', shine: '#b79af0' },
}
const GATE_Y = 72
const SOIL = 16 // grass and roots between the surface and the metal

function paintChip(ctx: Ctx, w: number, top: number, h: number, random: Random): Net[] {
  rect(ctx, '#171430', 0, top, w, h - top)
  Object.values(METAL).forEach(({ y, h: height }, i) => rect(ctx, i % 2 ? '#211c42' : '#1c1839', 0, top + y - 3, w, height + 4))
  rect(ctx, '#2d3560', 0, top + GATE_Y + 5, w, h)
  for (let x = 0; x < w; x += 5) rect(ctx, '#3d4880', x, top + GATE_Y + 4, 3, 4)

  const bar = (layer: keyof typeof METAL, x: number, width: number) => {
    const { y, h: height, color, shine } = METAL[layer]
    rect(ctx, color, x, top + y, width, height)
    rect(ctx, shine, x, top + y, width, 1)
  }
  /** Connects a gate up to the given layer, with a landing pad on every layer it passes. */
  const riser = (x: number, layer: keyof typeof METAL) => {
    rect(ctx, '#8a8ba3', x, top + METAL[layer].y, 2, GATE_Y - METAL[layer].y)
    for (const pad of (['m4', 'm3', 'm2', 'm1'] as const).filter((m) => METAL[m].y > METAL[layer].y)) bar(pad, x - 1, 4)
    rect(ctx, '#8fdb7e', x - 1, top + GATE_Y, 4, 4)
  }

  const nets: Net[] = []
  /** Fills a span with one wire, then fills the space underneath it with shorter, lower wires. */
  const wire = (layers: (keyof typeof METAL)[], from: number, to: number) => {
    const [layer, ...lower] = layers
    if (!layer) return
    const longest = { m5: 150, m3: 58, m1: 20 }[layer as 'm5' | 'm3' | 'm1']
    let x = from
    while (x < to - 14) {
      const width = Math.min(to - x, Math.round(longest * (0.55 + random() * 0.45)))
      if (width < 12) break
      bar(layer, x, width)
      riser(x + 1, layer)
      riser(x + width - 3, layer)
      const y = top + METAL[layer].y + Math.floor(METAL[layer].h / 2)
      nets.push([
        { x: x + 1, y: top + GATE_Y },
        { x: x + 1, y },
        { x: x + width - 3, y },
        { x: x + width - 3, y: top + GATE_Y },
      ])
      wire(lower, x + 8, x + width - 8)
      x += width + 5 + Math.round(random() * 5)
    }
  }
  wire(['m5', 'm3', 'm1'], -20, w + 20)
  for (let x = 8; x < w; x += 46) bar('m6', x, 22)
  for (let x = 14; x < w; x += 23) if (random() > 0.35) bar('m4', x, 5)
  return nets
}

/** Where things sit for a screen this size. The scene is taller than the screen: the rest is a scroll away. */
export function planScene(w: number, screen: number) {
  const ground = Math.round(screen * 0.66)
  return { ground, ...planDescent(w, ground + SOIL + GATE_Y) }
}

export function paintScene(ctx: Ctx, w: number, plan: ReturnType<typeof planScene>, sky: Sky): Scene {
  const random = randomFrom(1947)
  const palette = PALETTES[sky]
  const { ground } = plan
  paintSky(ctx, w, ground, sky, random)
  paintHills(ctx, w, ground, palette.hills)
  const nets = paintChip(ctx, w, ground + SOIL, plan.bumps, random)
  nets.push(...paintDescent(ctx, w, plan, nets))
  const treeX = Math.round(w * (w < 200 ? 0.72 : 0.8))
  paintTree(ctx, treeX, surface(ground, treeX) + 2, palette.blossom, random)
  const flowers = paintGrass(ctx, w, ground, palette.grass, random)
  return { ground, nets, flowers }
}

/** A cloud on its own small canvas, so it can drift without repainting the sky. */
export function paintCloud(sky: Sky, seed: number): HTMLCanvasElement {
  const random = randomFrom(seed)
  const [light, shade] = PALETTES[sky].cloud
  const canvas = document.createElement('canvas')
  canvas.width = 90
  canvas.height = 26
  const ctx = canvas.getContext('2d')!
  const puffs = Array.from({ length: 7 }, (_, i) => ({ x: 14 + i * 10, r: Math.round(5 + random() * 4 + 4 * Math.sin((i / 6) * Math.PI)) }))
  for (const p of puffs) disc(ctx, shade, p.x, 22 - p.r + 3, p.r)
  for (const p of puffs) disc(ctx, light, p.x, 22 - p.r, p.r - 1)
  ctx.clearRect(0, 20, 90, 6)
  return canvas
}

/** The point a given distance along a net, or null once past the end. */
export function along(net: Net, distance: number): Point | null {
  for (let i = 1; i < net.length; i++) {
    const [a, b] = [net[i - 1], net[i]]
    const length = Math.abs(b.x - a.x) + Math.abs(b.y - a.y)
    if (distance < length) {
      const t = distance / length
      return { x: Math.round(a.x + (b.x - a.x) * t), y: Math.round(a.y + (b.y - a.y) * t) }
    }
    distance -= length
  }
  return null
}
