import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { CLOCKS_PER_LINE, HSYNC, LINES, PINS, powerOn, RED, VSYNC } from './pong.ts'

const chip = await powerOn(readFileSync(new URL('./pong.wasm', import.meta.url)))
const count = (pins: Uint8Array, bit: number, on: boolean) => pins.reduce((n, pin) => n + Number(Boolean(pin & bit) === on), 0)

test('the sync pulses match 640x480 VGA timing', () => {
  const pins = chip.frame(0)
  assert.equal(count(pins, HSYNC, false), 96 * LINES)
  assert.equal(count(pins, VSYNC, false), 2 * CLOCKS_PER_LINE)
})

test('two paddles and a ball are drawn', () => {
  assert.equal(count(chip.frame(0), RED, true), 2 * (10 * 60) + 8 * 8)
})

test('a paddle moves two steps a frame while its pin is high', () => {
  const before = chip.registers().paddle1_y
  chip.frame(PINS.p1_up)
  assert.equal(chip.registers().paddle1_y, before - 2)
})
