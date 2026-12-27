// Reads layout.bin: the Pong tile's shapes, packed from its GDSII file on a 10 nm grid.
// Each cell type is stored once with its positions, then the metal routing between cells.

export type Rect = [x: number, y: number, w: number, h: number]
type Place = { x: number; y: number; flipX: boolean; flipY: boolean }
export type Cell = { name: string; w: number; h: number; layers: Rect[][]; places: Place[] }
export type Layout = { cells: Cell[]; routing: Rect[][] }

export const [TILE_W, TILE_H] = [16000, 10000] // 160 x 100 µm
export const LAYERS = ['Diffusion', 'Polysilicon', 'Local interconnect', 'Metal 1', 'Metal 2', 'Metal 3', 'Metal 4']
export const FIRST_METAL = 3 // routing starts here; cells use the layers up to and including it

function decode(bytes: Uint8Array): Layout {
  let at = 0
  const uint = () => {
    let value = 0
    for (let shift = 0; ; shift += 7) {
      const byte = bytes[at++]
      value += (byte & 127) * 2 ** shift
      if (byte < 128) return value
    }
  }
  const int = () => {
    const value = uint()
    return value % 2 ? -(value + 1) / 2 : value / 2
  }
  const list = (length: number, read: () => number) => Array.from({ length }, read)

  /** Shapes are grouped by size. Within a group, each position is a step from the one before. */
  const rects = () => {
    const groups = uint()
    let width = 0
    const widths = list(groups, uint).map((step) => (width += step))
    const heights = list(groups, uint)
    const counts = list(groups, uint)
    const total = counts.reduce((a, b) => a + b, 0)
    const [dy, dx] = [list(total, int), list(total, int)]
    let i = 0
    return counts.flatMap((count, g) => {
      let [x, y] = [0, 0]
      return Array.from({ length: count }, (): Rect => {
        x += dx[i]
        y += dy[i++]
        return [x, y, widths[g], heights[g]]
      })
    })
  }

  const cells = list(uint(), () => 0).map((): Cell => {
    const length = uint()
    const name = new TextDecoder().decode(bytes.subarray(at, (at += length)))
    const [w, h] = [uint(), uint()]
    const layers = [rects(), rects(), rects(), rects()]
    let [x, y] = [0, 0]
    const places = list(uint(), () => 0).map((): Place => {
      const turn = uint() // 0: as drawn, 2: turned by 180°, 4: flipped top to bottom, 6: flipped left to right
      y += int()
      x += int()
      return { x, y, flipX: turn === 2 || turn === 6, flipY: turn === 2 || turn === 4 }
    })
    return { name, w, h, layers, places }
  })
  return { cells, routing: LAYERS.slice(FIRST_METAL).map(rects) }
}

export async function unpack(packed: ReadableStream<Uint8Array<ArrayBuffer>>) {
  const stream = packed.pipeThrough(new DecompressionStream('gzip'))
  return decode(new Uint8Array(await new Response(stream).arrayBuffer()))
}

const KINDS: [RegExp, string][] = [
  [/^df/, 'flip-flop'],
  [/^(decap|fill|tap)/, 'filler, no logic'],
  [/^(clk|dly|buf)/, 'buffer'],
  [/^conb/, 'constant 0 or 1'],
  [/^inv/, 'inverter'],
  [/^mux/, 'multiplexer'],
]
export const kindOf = (name: string) => KINDS.find(([pattern]) => pattern.test(name))?.[1] ?? 'logic gate'

/** The cell under a point, if there is one. */
export function cellAt({ cells }: Layout, x: number, y: number) {
  return cells.find(({ w, h, places }) =>
    places.some((p) => {
      const [left, bottom] = [p.flipX ? p.x - w : p.x, p.flipY ? p.y - h : p.y]
      return x >= left && x < left + w && y >= bottom && y < bottom + h
    }),
  )
}
