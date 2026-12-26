// The garden look: raked blue sand, with chips where a rock garden has stones.
import { rect, type Ctx } from './pixels'

/** Centers as a share of the screen, radius in sand pixels. */
export const STONES = [
  { x: 0.24, y: 0.66, r: 40 },
  { x: 0.77, y: 0.34, r: 27 },
  { x: 0.63, y: 0.86, r: 18 },
]
export const SAND_SCALE = 2
const FURROW = 12

const DARK = [10, 30, 62]
const LIGHT = [172, 200, 224]

function paintStone(ctx: Ctx, cx: number, cy: number, r: number) {
  const legs = Math.round(r / 5)
  for (let i = 0; i < legs; i++) {
    const at = ((i + 0.5) / legs) * r * 2 - r - 1.5
    for (const side of [-r - 5, r]) {
      rect(ctx, '#b4bccb', cx + side, cy + at, 5, 3)
      rect(ctx, '#b4bccb', cx + at, cy + side, 3, 5)
    }
  }
  rect(ctx, '#171b2a', cx - r, cy - r, r * 2, r * 2)
  rect(ctx, '#3a4157', cx - r, cy - r, r * 2, 2)
  rect(ctx, '#3a4157', cx - r, cy - r, 2, r * 2)
  rect(ctx, '#3a4157', cx - r + 6, cy - r + 6, 4, 4)
}

export function paintGarden(canvas: HTMLCanvasElement) {
  const w = (canvas.width = Math.ceil(innerWidth / SAND_SCALE))
  const h = (canvas.height = Math.ceil(innerHeight / SAND_SCALE))
  const ctx = canvas.getContext('2d')!
  const stones = STONES.map((s) => ({ x: Math.round(s.x * w), y: Math.round(s.y * h), r: s.r }))

  /** Rings around a stone, and long waves everywhere else. */
  const furrow = (x: number, y: number) => {
    for (const s of stones) {
      // The fourth power gives rounded squares, so the rings follow the chip's outline.
      const away = Math.pow((x - s.x) ** 4 + (y - s.y) ** 4, 0.25) - s.r
      if (away < s.r * 1.9) return Math.sin((away / FURROW) * Math.PI * 2)
    }
    const wave = y + 34 * Math.sin(x / 120 + y / 260) + 12 * Math.sin(x / 47 - y / 90)
    return Math.sin((wave / FURROW) * Math.PI * 2)
  }

  const image = ctx.createImageData(w, h)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const slope = furrow(x + 1, y + 1.5) - furrow(x - 1, y - 1.5) // lit from the top left
      const tone = Math.max(0, Math.min(1, 0.36 + slope * 0.15 + (Math.random() - 0.5) * 0.42))
      const at = (y * w + x) * 4
      for (let c = 0; c < 3; c++) image.data[at + c] = DARK[c] + (LIGHT[c] - DARK[c]) * tone
      image.data[at + 3] = 255
    }
  ctx.putImageData(image, 0, 0)
  ctx.globalAlpha = 0.35
  for (const s of stones) rect(ctx, '#050d1f', s.x - s.r + 5, s.y - s.r + 6, s.r * 2 + 4, s.r * 2 + 4)
  ctx.globalAlpha = 1
  for (const s of stones) paintStone(ctx, s.x, s.y, s.r)
}
