import { useEffect, useRef, useState } from 'react'
import * as vga from '../chip/pong'
import binary from '../chip/pong.wasm?url'

const KEYS: Record<string, keyof typeof vga.PINS> = { KeyW: 'p1_up', KeyS: 'p1_down', ArrowUp: 'p2_up', ArrowDown: 'p2_down' }
const FRAME = 1000 / 60

/** Draws one output pin over a scan line. */
function pinPath(pins: Uint8Array, line: number, bit: number) {
  const level = (i: number) => (pins[line * vga.CLOCKS_PER_LINE + i] & bit ? 3 : 17)
  let path = `M0 ${level(0)}`
  for (let i = 1; i < vga.CLOCKS_PER_LINE; i++) if (level(i) !== level(i - 1)) path += `H${i}V${level(i)}`
  return `${path}H${vga.CLOCKS_PER_LINE}`
}

function paint(screen: CanvasRenderingContext2D, image: ImageData, pins: Uint8Array, line: number) {
  const pixels = new Uint32Array(image.data.buffer)
  for (let y = 0; y < vga.HEIGHT; y++) {
    const dark = y >> 1 === line >> 1 ? 0xff_e0_48_2a : 0xff_26_17_1a // the traced line is blue. Bytes run A, B, G, R.
    for (let x = 0; x < vga.WIDTH; x++) pixels[y * vga.WIDTH + x] = pins[y * vga.CLOCKS_PER_LINE + x] & vga.RED ? 0xffffffff : dark
  }
  screen.putImageData(image, 0, 0)
}

export function Pong() {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const traces = useRef<SVGGElement>(null)
  const readout = useRef<HTMLParagraphElement>(null)
  const line = useRef(vga.HEIGHT / 2)
  const held = useRef(0)
  const [running, setRunning] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [players, setPlayers] = useState(0)
  const [chip, setChip] = useState<vga.Chip>()
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    fetch(binary)
      .then((response) => response.arrayBuffer())
      .then(vga.powerOn)
      .then(setChip, () => setFailed(true))
  }, [])

  useEffect(() => {
    if (!chip) return
    const screen = canvas.current!.getContext('2d')!
    const image = screen.createImageData(vga.WIDTH, vga.HEIGHT)

    const show = (pins: Uint8Array) => {
      paint(screen, image, pins, line.current)
      const paths = traces.current!.children
      ;[vga.HSYNC, vga.VSYNC, vga.RED].forEach((bit, i) => paths[i].setAttribute('d', pinPath(pins, line.current, bit)))
      const registers = Object.entries(chip.registers()).map(([name, value]) => `${name} ${String(value).padEnd(3)}`)
      readout.current!.textContent = registers.join('  ')
    }
    const step = () => {
      const registers = chip.registers()
      const left = players > 0 ? 0 : vga.autopilot(registers, 1)
      const right = players > 1 ? 0 : vga.autopilot(registers, 2)
      return chip.frame(held.current | left | right)
    }
    if (!running) {
      show(step())
      return
    }

    let last = performance.now()
    let request = requestAnimationFrame(function loop(now) {
      request = requestAnimationFrame(loop)
      if (now - last < FRAME - 1 || !canvas.current!.offsetParent) return // minimized windows rest
      const due = Math.min(3, Math.max(1, Math.round((now - last) / FRAME)))
      last = now
      let pins = step()
      for (let i = 1; i < due; i++) pins = step()
      show(pins)
    })
    return () => cancelAnimationFrame(request)
  }, [chip, running, players])

  // Keys work while this window is in front, wherever the focus is inside it.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const pin = KEYS[event.code]
      if (!pin || (event.type === 'keydown' && !root.current!.closest('.window.active'))) return
      event.preventDefault()
      press(pin, event.type === 'keydown')
    }
    const release = () => (held.current = 0)
    addEventListener('keydown', onKey)
    addEventListener('keyup', onKey)
    addEventListener('blur', release)
    return () => {
      removeEventListener('keydown', onKey)
      removeEventListener('keyup', onKey)
      removeEventListener('blur', release)
    }
  }, [])

  const press = (pin: keyof typeof vga.PINS, down: boolean) => {
    held.current = down ? held.current | vga.PINS[pin] : held.current & ~vga.PINS[pin]
    if (down) setPlayers((n) => Math.max(n, pin.startsWith('p2') ? 2 : 1))
  }
  const pad = (pin: keyof typeof vga.PINS, text: string) => (
    <button onPointerDown={() => press(pin, true)} onPointerUp={() => press(pin, false)} onPointerLeave={() => press(pin, false)}>
      {text}
    </button>
  )

  return (
    <div ref={root} className="waves pong">
      <p>
        This is my Pong RTL, compiled to run in your browser. Every pixel comes off its VGA pins, 25.2 million clocks a second.
        Play the left paddle with W and S, and the right one with ↑ and ↓.
        {failed && ' It could not load. Reload the page to try again.'}
      </p>
      <canvas
        ref={canvas}
        width={vga.WIDTH}
        height={vga.HEIGHT}
        role="img"
        aria-label="Pong, drawn from the chip’s video output"
        onPointerMove={({ nativeEvent, currentTarget }) => {
          line.current = Math.max(0, Math.min(vga.HEIGHT - 1, Math.floor((nativeEvent.offsetY / currentTarget.clientHeight) * vga.HEIGHT)))
        }}
      />
      <div className="controls">
        <button onClick={() => setRunning(!running)}>{running ? 'Pause' : 'Run'}</button>
        {pad('p1_up', 'Left ↑')}
        {pad('p1_down', 'Left ↓')}
        {pad('p2_up', 'Right ↑')}
        {pad('p2_down', 'Right ↓')}
      </div>
      <div className="pins">
        <p>
          {['hsync', 'vsync', 'red'].map((name) => (
            <span key={name}>{name}</span>
          ))}
        </p>
        <svg viewBox={`0 0 ${vga.CLOCKS_PER_LINE} 60`} preserveAspectRatio="none" role="img" aria-label="The output pins over one scan line">
          <g ref={traces}>
            {[0, 20, 40].map((y) => (
              <path key={y} transform={`translate(0 ${y})`} />
            ))}
          </g>
        </svg>
      </div>
      <p className="verdict" ref={readout} />
      <p className="quiet">The traces show the blue scan line, 800 clocks long. Point at the screen to pick another line.</p>
    </div>
  )
}
