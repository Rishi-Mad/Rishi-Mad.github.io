import { useEffect, useRef, useState, type PointerEvent } from 'react'
import metal1 from '../layout/metal1.webp'
import metal2 from '../layout/metal2.webp'
import metal3 from '../layout/metal3.webp'
import metal4 from '../layout/metal4.webp'

const LAYERS = [
  { name: 'Metal 1', image: metal1, color: '#2a48e0' },
  { name: 'Metal 2', image: metal2, color: '#d9803f' },
  { name: 'Metal 3', image: metal3, color: '#f6d44d' },
  { name: 'Metal 4', image: metal4, color: '#7fd6d0' },
]
const MAX_ZOOM = 5

/** x and y move the picture, as a share of its own size. At zoom 1 it fills the frame. */
type View = { x: number; y: number; zoom: number }

function clamp({ x, y, zoom }: View): View {
  const near = Math.max(1, Math.min(MAX_ZOOM, zoom))
  const edge = (near - 1) / 2
  return { x: Math.max(-edge, Math.min(edge, x)), y: Math.max(-edge, Math.min(edge, y)), zoom: near }
}

export function Layout() {
  const frame = useRef<HTMLDivElement>(null)
  const [view, setView] = useState<View>({ x: 0, y: 0, zoom: 1 })
  const [shown, setShown] = useState(LAYERS.map(() => true))

  const zoomBy = (factor: number) => setView((v) => clamp({ x: v.x * factor, y: v.y * factor, zoom: v.zoom * factor }))

  // React's own wheel handler can't stop the window from scrolling.
  useEffect(() => {
    const element = frame.current!
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      zoomBy(event.deltaY < 0 ? 1.25 : 0.8)
    }
    element.addEventListener('wheel', onWheel, { passive: false })
    return () => element.removeEventListener('wheel', onWheel)
  }, [])

  const drag = ({ buttons, movementX, movementY, currentTarget }: PointerEvent) => {
    if (!buttons) return
    setView((v) => clamp({ ...v, x: v.x + movementX / currentTarget.clientWidth, y: v.y + movementY / currentTarget.clientHeight }))
  }

  return (
    <div className="waves layout">
      <p>
        This is the metal wiring of my Pong chip on SkyWater 130 nm. The tile is 160×100 µm, about as wide as two human hairs.
      </p>
      <div
        ref={frame}
        className="tile"
        role="img"
        aria-label="Metal wiring of the Pong chip"
        onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
        onPointerMove={drag}
      >
        {LAYERS.map(({ name, image }, i) => (
          <img
            key={name}
            src={image}
            alt=""
            draggable={false}
            hidden={!shown[i]}
            style={{ transform: `translate(${view.x * 100}%, ${view.y * 100}%) scale(${view.zoom})` }}
          />
        ))}
      </div>
      <div className="controls">
        <button onClick={() => zoomBy(1.6)}>Zoom in</button>
        <button onClick={() => zoomBy(1 / 1.6)}>Zoom out</button>
        {LAYERS.map(({ name, color }, i) => (
          <label key={name}>
            <input type="checkbox" checked={shown[i]} onChange={() => setShown(shown.with(i, !shown[i]))} />
            <i style={{ background: color }} />
            {name}
          </label>
        ))}
      </div>
      <p className="quiet">Designed in Purdue STARS. These are pictures only. The design files are not part of this site.</p>
    </div>
  )
}
