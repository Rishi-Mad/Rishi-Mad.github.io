import { useEffect, useRef, useState } from 'react'
import { cellAt, FIRST_METAL, kindOf, LAYERS, TILE_H, TILE_W, unpack, type Cell, type Layout as Chip, type Rect } from '../chip/layout'
import binary from '../chip/layout.bin?url'

const COLORS = ['#3f9d5a', '#d8434a', '#7a55c7', '#2a48e0', '#d9803f', '#f6d44d', '#7fd6d0']
const MAX_ZOOM = 40

type View = { x: number; y: number; zoom: number } // the tile point at the center; zoom 1 fits the tile
type Shapes = { cells: { cell: Cell; paths: Path2D[] }[]; routing: Path2D[] }

function pathOf(rects: Rect[]) {
  const path = new Path2D()
  for (const rect of rects) path.rect(...rect)
  return path
}

const scaleOf = (canvas: HTMLCanvasElement, { zoom }: View) => Math.min(canvas.width / TILE_W, canvas.height / TILE_H) * zoom

function paint(canvas: HTMLCanvasElement, { cells, routing }: Shapes, view: View, shown: boolean[], picked?: Cell) {
  const ctx = canvas.getContext('2d')!
  const scale = scaleOf(canvas, view)
  const left = canvas.width / 2 - view.x * scale
  const bottom = canvas.height / 2 + view.y * scale // y grows upward in a layout
  const place = (x: number, y: number, flipX = false, flipY = false) =>
    ctx.setTransform(flipX ? -scale : scale, 0, 0, flipY ? scale : -scale, left + x * scale, bottom - y * scale)

  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.globalAlpha = 1
  ctx.fillStyle = '#1a1726'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.globalAlpha = 0.75
  LAYERS.forEach((_, layer) => {
    if (!shown[layer]) return
    ctx.fillStyle = COLORS[layer]
    if (layer <= FIRST_METAL)
      for (const { cell, paths } of cells)
        for (const p of cell.places) {
          place(p.x, p.y, p.flipX, p.flipY)
          ctx.fill(paths[layer])
        }
    if (layer < FIRST_METAL) return
    place(0, 0)
    ctx.fill(routing[layer - FIRST_METAL])
  })
  if (!picked) return
  ctx.fillStyle = 'white'
  ctx.globalAlpha = 0.6
  for (const p of picked.places) {
    place(p.x, p.y, p.flipX, p.flipY)
    ctx.fillRect(0, 0, picked.w, picked.h)
  }
}

export function Layout() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [chip, setChip] = useState<Chip>()
  const [shapes, setShapes] = useState<Shapes>()
  const [failed, setFailed] = useState(false)
  const [view, setView] = useState<View>({ x: TILE_W / 2, y: TILE_H / 2, zoom: 1 })
  const [size, setSize] = useState({ w: 640, h: 400 })
  const [shown, setShown] = useState(LAYERS.map(() => true))
  const [picked, setPicked] = useState<Cell>()

  useEffect(() => {
    fetch(binary)
      .then((response) => unpack(response.body!))
      .then((layout) => {
        setChip(layout)
        setShapes({ cells: layout.cells.map((cell) => ({ cell, paths: cell.layers.map(pathOf) })), routing: layout.routing.map(pathOf) })
      })
      .catch(() => setFailed(true))
  }, [])

  const zoomBy = (factor: number) => setView((v) => ({ ...v, zoom: Math.max(1, Math.min(MAX_ZOOM, v.zoom * factor)) }))

  useEffect(() => {
    const canvas = canvasRef.current!
    const observer = new ResizeObserver(([{ contentRect }]) => {
      if (contentRect.width) setSize({ w: Math.round(contentRect.width * devicePixelRatio), h: Math.round(contentRect.height * devicePixelRatio) })
    })
    // React's own wheel handler can't stop the window from scrolling.
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      zoomBy(event.deltaY < 0 ? 1.25 : 0.8)
    }
    observer.observe(canvas)
    canvas.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      observer.disconnect()
      canvas.removeEventListener('wheel', onWheel)
    }
  }, [])

  useEffect(() => {
    if (!shapes) return
    const request = requestAnimationFrame(() => paint(canvasRef.current!, shapes, view, shown, picked))
    return () => cancelAnimationFrame(request)
  }, [shapes, view, size, shown, picked])

  const onMove = ({ nativeEvent: event, currentTarget: canvas }: React.PointerEvent<HTMLCanvasElement>) => {
    const scale = scaleOf(canvas, view) / devicePixelRatio
    if (event.buttons) {
      setView((v) => ({
        ...v,
        x: Math.max(0, Math.min(TILE_W, v.x - event.movementX / scale)),
        y: Math.max(0, Math.min(TILE_H, v.y + event.movementY / scale)),
      }))
    } else if (chip) {
      const x = view.x + (event.offsetX - canvas.clientWidth / 2) / scale
      const y = view.y - (event.offsetY - canvas.clientHeight / 2) / scale
      setPicked(cellAt(chip, x, y))
    }
  }

  const status = picked
    ? `${picked.name}: ${kindOf(picked.name)}. ${picked.places.length} on this chip.`
    : 'Point at a cell to see what it is. Drag to move, scroll to zoom.'

  return (
    <div className="waves layout">
      <p>
        This is my Pong chip on SkyWater 130 nm, drawn from its GDSII file. The tile is 160×100 µm, about as wide as two human hairs.
      </p>
      <canvas
        ref={canvasRef}
        width={size.w}
        height={size.h}
        role="img"
        aria-label="Layout of the Pong chip"
        onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
        onPointerMove={onMove}
        onPointerLeave={() => setPicked(undefined)}
      />
      <p className="verdict">{failed ? 'The layout could not load. Reload the page to try again.' : chip ? status : 'Loading the layout.'}</p>
      <div className="controls">
        <button onClick={() => zoomBy(1.6)}>Zoom in</button>
        <button onClick={() => zoomBy(1 / 1.6)}>Zoom out</button>
        {LAYERS.map((name, i) => (
          <label key={name}>
            <input type="checkbox" checked={shown[i]} style={{ accentColor: COLORS[i] }} onChange={() => setShown(shown.with(i, !shown[i]))} />
            <i style={{ background: COLORS[i] }} />
            {name}
          </label>
        ))}
      </div>
      <p className="quiet">The square pads under each via are left out.</p>
    </div>
  )
}
