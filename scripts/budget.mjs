// Fails the build if the site gets heavy. The first version of this site shipped 20 MB of wallpapers.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

const BUDGET_KB = 480 // everything in dist, gzipped, apart from the link preview card. A visit loads one of the three photos.
const files = readdirSync('dist', { recursive: true }).map((name) => join('dist', name))
const sizes = files
  .filter((file) => statSync(file).isFile() && !file.endsWith('card.png'))
  .map((file) => ({ file, kb: gzipSync(readFileSync(file)).length / 1024 }))
  .sort((a, b) => b.kb - a.kb)

const total = sizes.reduce((sum, { kb }) => sum + kb, 0)
process.stdout.write(`dist: ${total.toFixed(0)} KB of ${BUDGET_KB} KB\n`)
if (total > BUDGET_KB) {
  process.stderr.write(`Over budget. Largest files:\n${sizes.slice(0, 5).map(({ file, kb }) => `  ${kb.toFixed(0)} KB  ${file}`).join('\n')}\n`)
  process.exit(1)
}
