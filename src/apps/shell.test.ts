import assert from 'node:assert/strict'
import { test } from 'node:test'
import { complete, run } from './shell.ts'

const apps = ['about', 'waves']

test('cd, ls and cat walk the project folders', () => {
  const { cwd } = run('cd silicon', '', apps)
  assert.equal(cwd, 'silicon')
  assert.match(run('ls', cwd, apps).out, /dijkstra-accelerator\.txt/)
  assert.match(run('cat dijkstra-accelerator.txt', cwd, apps).out, /shortest-path/)
  assert.equal(run('cd ..', cwd, apps).cwd, '')
})

test('bad paths explain themselves and stay put', () => {
  assert.deepEqual(run('cd nowhere', 'silicon', apps), { out: 'cd: nowhere: no such folder', cwd: 'silicon' })
  assert.match(run('cat constructor', '', apps).out, /no such file/)
})

test('open only launches real apps', () => {
  assert.equal(run('open waves', '', apps).open, 'waves')
  assert.equal(run('open doom', '', apps).open, undefined)
  assert.equal(run('make sim', '', apps).open, 'waves')
})

test('tab completes a unique match, including inside a folder', () => {
  assert.equal(complete('cd sil', '', apps), 'cd silicon/')
  assert.equal(complete('cat silicon/dij', '', apps), 'cat silicon/dijkstra-accelerator.txt')
  assert.equal(complete('cat ', '', apps), 'cat ')
  assert.equal(complete('open wa', '', apps), 'open waves')
})
