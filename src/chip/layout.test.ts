import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { cellAt, kindOf, TILE_H, TILE_W, unpack } from './layout.ts'

const layout = await unpack(new Blob([readFileSync(new URL('./layout.bin', import.meta.url))]).stream())

test('every cell lands inside the tile', () => {
  assert.equal(layout.cells.reduce((n, c) => n + c.places.length, 0), 2012)
  for (const { w, h, places } of layout.cells)
    for (const p of places) {
      const [left, bottom] = [p.flipX ? p.x - w : p.x, p.flipY ? p.y - h : p.y]
      assert.ok(left >= 0 && bottom >= 0 && left + w <= TILE_W && bottom + h <= TILE_H)
    }
})

test('routing stays inside the tile on all four metals', () => {
  assert.equal(layout.routing.length, 4)
  for (const [x, y, w, h] of layout.routing.flat()) assert.ok(x >= 0 && y >= 0 && x + w <= TILE_W && y + h <= TILE_H)
})

test('a point finds the cell drawn there', () => {
  const flop = layout.cells.find((c) => kindOf(c.name) === 'flip-flop')!
  const { x, y, flipX, flipY } = flop.places[0]
  assert.equal(cellAt(layout, x + (flipX ? -50 : 50), y + (flipY ? -50 : 50)), flop)
  assert.equal(cellAt(layout, 0, 0), undefined)
})
