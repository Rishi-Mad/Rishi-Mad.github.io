import { useEffect, useRef } from 'react'
import { bugs } from '../bugs'
import { Butterfly, type Perch } from './butterfly'
import { paintGarden, SAND_SCALE, STONES } from './garden'
import { along, paintCloud, paintScene, planScene, type Sky } from './scene'

const FLYING = 6
const REACH = 13 // how close a click has to be, in scene pixels
const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)]

type Props = {
  garden: boolean
  sky: Sky
  caught: string[]
  onCatch: (id: string) => void
  onChip: () => void
}

/** The wallpaper. The meadow scrolls down to the chip; the garden fits the screen. */
export function Meadow({ garden, sky, caught, onCatch, onChip }: Props) {
  const scroller = useRef<HTMLDivElement>(null)
  const sandRef = useRef<HTMLCanvasElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const flock = useRef<Butterfly[]>([])
  const live = useRef({ caught, onCatch })
  useEffect(() => {
    live.current = { caught, onCatch }
  })

  useEffect(() => {
    const canvas = canvasRef.current!
    const view = scroller.current!
    const ctx = canvas.getContext('2d')!
    const backdrop = document.createElement('canvas')
    const clouds = [1, 2, 3, 4].map((seed) => ({ image: paintCloud(sky, seed), x: seed * 137, height: 0.04 + ((seed * 29) % 60) / 200 }))
    const still = matchMedia('(prefers-reduced-motion: reduce)')
    let scale = 3
    let scene = { ground: 0, nets: [], flowers: [] } as ReturnType<typeof paintScene>
    let pulses: { net: number; distance: number }[] = []

    const resize = () => {
      scale = innerWidth < 700 ? 2 : Math.max(3, Math.round(innerHeight / 300))
      pulses = []
      const [w, h] = [Math.ceil(innerWidth / scale), Math.ceil(innerHeight / scale)]
      const plan = planScene(w, h)
      for (const c of [canvas, backdrop]) {
        c.width = w
        c.height = garden ? h : plan.height
      }
      canvas.style.width = `${w * scale}px`
      if (garden) {
        paintGarden(sandRef.current!)
        scene = { ground: h, nets: [], flowers: STONES.map((s) => ({ x: s.x * w, y: s.y * h - (s.r * SAND_SCALE) / scale })) }
        return
      }
      scene = paintScene(backdrop.getContext('2d')!, w, plan, sky)
      view.style.setProperty('--chip-top', `${plan.chip.y * scale}px`)
      view.style.setProperty('--chip-size', `${plan.chip.size * scale}px`)
    }

    // Butterflies sit on flowers, icons and window title bars.
    const nextPerch = (): Perch => {
      const element = Math.random() < 0.5 && pick([...document.querySelectorAll('[data-perch]')])
      const offset = 0.15 + Math.random() * 0.7
      if (!element) {
        const flower = pick(scene.flowers)
        return { at: () => flower }
      }
      return {
        at: () => {
          const box = element.getBoundingClientRect()
          if (!box.width) return null // closed or minimized
          return { x: (box.left + box.width * offset) / scale, y: (box.top + view.scrollTop) / scale + 1 }
        },
      }
    }

    // Bugs that have not been caught yet come first.
    const refill = () => {
      const flying = flock.current.map((b) => b.bug.id)
      const free = bugs.filter((b) => !flying.includes(b.id))
      const wanted = free.filter((b) => !live.current.caught.includes(b.id))
      const perch = nextPerch()
      const start = still.matches ? (perch.at() ?? scene.flowers[0]) : { x: Math.random() < 0.5 ? -8 : canvas.width + 8, y: scene.ground * Math.random() }
      flock.current.push(new Butterfly(pick(wanted.length ? wanted : free), start.x, start.y, perch))
    }

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(backdrop, 0, 0)
      for (const cloud of garden ? [] : clouds) {
        cloud.x = (cloud.x + dt * 1.5) % (canvas.width + 90)
        ctx.drawImage(cloud.image, Math.round(cloud.x - 90), Math.round(cloud.height * scene.ground))
      }
      if (dt && pulses.length < scene.nets.length / 4) pulses.push({ net: Math.floor(Math.random() * scene.nets.length), distance: 0 })
      pulses = pulses.filter((pulse) => {
        pulse.distance += dt * 55
        for (let tail = 0; tail < 9; tail++) {
          const spot = along(scene.nets[pulse.net], Math.max(0, pulse.distance - tail))
          if (!spot) continue
          ctx.fillStyle = tail < 3 ? '#fffbe0' : '#f6d44d'
          ctx.fillRect(spot.x, spot.y, 2, 2)
        }
        return along(scene.nets[pulse.net], pulse.distance - 9)
      })
      for (const butterfly of flock.current) {
        if (dt) butterfly.step(dt, nextPerch)
        butterfly.draw(ctx)
      }
    }

    const grab = (event: PointerEvent) => {
      const x = event.offsetX / scale
      const y = event.offsetY / scale + 4
      const hit = flock.current.find((b) => Math.hypot(b.x - x, b.y - y) < REACH)
      if (!hit) return
      flock.current = flock.current.filter((b) => b !== hit)
      live.current.onCatch(hit.bug.id)
      setTimeout(refill, 1500)
    }

    resize()
    view.parentElement!.style.setProperty('--scroll', `${view.scrollTop}px`) // a new visit starts at the surface
    while (flock.current.length < FLYING) refill()

    let last = performance.now()
    let frame = requestAnimationFrame(function loop(now) {
      frame = requestAnimationFrame(loop)
      if (now - last < 33) return
      draw(still.matches ? 0 : Math.min(0.1, (now - last) / 1000))
      last = now
    })
    addEventListener('resize', resize)
    canvas.addEventListener('pointerdown', grab)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('resize', resize)
      canvas.removeEventListener('pointerdown', grab)
    }
  }, [garden, sky])

  return (
    <>
      {garden && <canvas ref={sandRef} className="sand" aria-hidden="true" />}
      <div
        ref={scroller}
        className="scene"
        // The icons and windows sit on the surface, so they slide away with it.
        onScroll={({ currentTarget: view }) => view.parentElement!.style.setProperty('--scroll', `${view.scrollTop}px`)}
      >
        <canvas ref={canvasRef} aria-hidden="true" />
        {!garden && (
          <>
            <button className="dig" onClick={() => scroller.current!.scrollTo({ top: scroller.current!.scrollHeight })}>
              Follow the wires down
            </button>
            <button className="chip" onClick={onChip}>
              <span>Look inside the Pong chip</span>
            </button>
          </>
        )}
      </div>
    </>
  )
}
