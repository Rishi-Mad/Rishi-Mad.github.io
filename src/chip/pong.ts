// The Pong RTL, compiled to WebAssembly by way of Yosys. Nothing here plays the game: it only drives the pins.

export const CLOCKS_PER_LINE = 800
export const LINES = 525
const CLOCKS_PER_FRAME = CLOCKS_PER_LINE * LINES
export const [WIDTH, HEIGHT] = [640, 480]

export const HSYNC = 1
export const VSYNC = 2
export const RED = 4 // green and blue always match it

export const PINS = { p1_up: 1, p1_down: 2, p2_up: 4, p2_down: 8 }

const REGISTERS = ['ball_x', 'ball_y', 'paddle1_y', 'paddle2_y'] as const
type Registers = Record<(typeof REGISTERS)[number], number>
type Exports = Record<keyof Registers | 'reset', () => number> & { memory: WebAssembly.Memory; frame: (pins: number) => number }

export async function powerOn(binary: BufferSource) {
  const { instance } = await WebAssembly.instantiate(binary)
  const chip = instance.exports as unknown as Exports
  chip.reset()
  return {
    /** Runs one frame and returns the output pins on every clock. */
    frame: (pins: number) => new Uint8Array(chip.memory.buffer, chip.frame(pins), CLOCKS_PER_FRAME),
    registers: () => Object.fromEntries(REGISTERS.map((name) => [name, chip[name]()])) as Registers,
  }
}

export type Chip = Awaited<ReturnType<typeof powerOn>>

/** Holds a paddle level with the ball. It reacts late, so it can be beaten. */
export function autopilot(r: Registers, player: 1 | 2): number {
  const near = player === 1 ? r.ball_x < 90 : r.ball_x > 230
  const gap = r.ball_y + 2 - ((player === 1 ? r.paddle1_y : r.paddle2_y) + 15)
  if (!near || Math.abs(gap) < 6) return 0
  return PINS[`p${player}_${gap < 0 ? 'up' : 'down'}`]
}
