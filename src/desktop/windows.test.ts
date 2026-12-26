import assert from 'node:assert/strict'
import { test } from 'node:test'
import { focused, reduce, type Win } from './windows.ts'

const rect = { x: 10, y: 10, w: 400, h: 300 }
const open = (...ids: string[]) =>
  ids.reduce<Win[]>((wins, id) => reduce(wins, { type: 'open', id, rect }), [])

test('opening an app twice raises it instead of duplicating it', () => {
  const wins = reduce(open('a', 'b'), { type: 'open', id: 'a', rect })
  assert.deepEqual(wins.map((w) => w.id), ['b', 'a'])
})

test('minimizing hands focus to the next window down', () => {
  const wins = reduce(open('a', 'b'), { type: 'minimize', id: 'b' })
  assert.equal(focused(wins), 'a')
  assert.equal(focused(reduce(wins, { type: 'focus', id: 'b' })), 'b')
})

test('a window cannot be dragged above the screen or shrunk to nothing', () => {
  const [win] = reduce(open('a'), { type: 'place', id: 'a', rect: { y: -50, w: 1, h: 1 } })
  assert.deepEqual([win.y, win.w, win.h], [0, 300, 180])
})

test('actions on a closed window do nothing', () => {
  const wins = open('a')
  assert.equal(reduce(wins, { type: 'minimize', id: 'gone' }), wins)
})
