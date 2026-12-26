export type Ctx = CanvasRenderingContext2D
export type Point = { x: number; y: number }
export type Net = Point[]

export const rect = (ctx: Ctx, color: string, x: number, y: number, w: number, h: number) => {
  ctx.fillStyle = color
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
}

export function disc(ctx: Ctx, color: string, cx: number, cy: number, r: number) {
  for (let y = -r; y <= r; y++) {
    const half = Math.round(Math.sqrt(r * r - y * y))
    rect(ctx, color, cx - half, cy + y, half * 2 + 1, 1)
  }
}
