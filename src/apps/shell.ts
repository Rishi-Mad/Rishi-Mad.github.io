// A tiny read-only shell. Files are generated from content.ts, so nothing is written twice.
import { contacts, folders, person, projects, skills } from '../content.ts'

type Dir = { [name: string]: string | Dir }

const lines = (rows: string[][]) => rows.map(([k, v]) => `${k.padEnd(10)}${v}`).join('\n')

const home: Dir = {
  'about.txt': `${person.name}\n${person.intro}\n\n${lines(person.facts)}`,
  'skills.txt': skills.map(([k, v]) => `${k.padEnd(14)}${v}`).join('\n'),
  'contact.txt': lines(contacts.map((c) => [c.label, c.text])),
  ...Object.fromEntries(
    Object.keys(folders).map((folder) => [
      folder,
      Object.fromEntries(
        projects
          .filter((p) => p.folder === folder)
          .map((p) => [
            `${p.slug}.txt`,
            [p.title, p.status, p.built, '', p.summary, ...p.points.map((x) => `  * ${x}`)].join('\n'),
          ]),
      ),
    ]),
  ),
}

const HELP = `ls [dir]      list files
cd [dir]      change folder
cat <file>    print a file
open <app>    open a window: APPS
make sim      run the FIFO testbench
fetch         about this machine
clear         clear the screen
Tab completes names. Up and down recall commands.`

export type Result = { out: string; cwd: string; open?: string; clear?: boolean }

/** Resolves a path against cwd. Paths are relative to home: '' is home itself. */
function resolve(cwd: string, arg: string): { path: string; node: string | Dir | undefined } {
  const parts = arg.startsWith('~') || arg.startsWith('/') ? [] : cwd.split('/').filter(Boolean)
  for (const part of arg.replace(/^~/, '').split('/')) {
    if (part === '..') parts.pop()
    else if (part && part !== '.') parts.push(part)
  }
  let node: string | Dir | undefined = home
  for (const part of parts) node = typeof node === 'object' && Object.hasOwn(node, part) ? node[part] : undefined
  return { path: parts.join('/'), node }
}

const list = (dir: Dir) => Object.entries(dir).map(([name, node]) => (typeof node === 'string' ? name : `${name}/`))

type Call = { arg: string; cwd: string; apps: string[]; path: string; node: string | Dir | undefined }

const fetch = () => `rishi@purdue\n------------\n${lines(person.facts)}`

/** Each command returns its output, or a Result when it does more than print. */
const COMMANDS: Record<string, (call: Call) => string | Partial<Result>> = {
  help: ({ apps }) => HELP.replace('APPS', apps.join(', ')),
  ls: ({ arg, node }) => {
    if (node === undefined) return `ls: ${arg}: no such file or folder`
    return typeof node === 'string' ? arg : list(node).join('\n')
  },
  cd: ({ arg, path, node }) => (typeof node === 'object' ? { cwd: arg ? path : '' } : `cd: ${arg}: no such folder`),
  cat: ({ arg, node }) => {
    if (!arg) return 'cat: name a file, for example: cat about.txt'
    if (node === undefined) return `cat: ${arg}: no such file`
    return typeof node === 'string' ? node : `cat: ${arg}: is a folder`
  },
  pwd: ({ cwd }) => `/home/rishi${cwd && `/${cwd}`}`,
  whoami: () => 'rishi',
  fetch,
  neofetch: fetch,
  open: ({ arg, apps }) => (apps.includes(arg) ? { out: `opening ${arg}`, open: arg } : `open: try one of ${apps.join(', ')}`),
  make: ({ arg }) => (arg === 'sim' ? { out: 'running fifo_tb', open: 'waves' } : `make: no rule for '${arg}'. Try: make sim`),
  sudo: () => 'rishi is not in the sudoers file. This incident will be reported.',
  clear: () => ({ clear: true }),
}

export function run(line: string, cwd: string, apps: string[]): Result {
  const [name, arg = ''] = line.trim().split(/\s+/)
  if (!name) return { out: '', cwd }
  if (!Object.hasOwn(COMMANDS, name)) return { out: `${name}: command not found. Type help for the list.`, cwd }
  const result = COMMANDS[name]({ arg, cwd, apps, ...resolve(cwd, arg) })
  return { out: '', cwd, ...(typeof result === 'string' ? { out: result } : result) }
}

/** Completes the last word of the line when exactly one name fits. */
export function complete(line: string, cwd: string, apps: string[]): string {
  const [, head, word] = /^(.*?)([^\s/]*)$/.exec(line)!
  const dir = /\S*$/.exec(head)![0]
  const { node } = resolve(cwd, dir)
  const names = line.startsWith('open ') ? apps : typeof node === 'object' ? list(node) : []
  const fits = names.filter((name) => name.startsWith(word))
  return head.trim() && fits.length === 1 ? head + fits[0] : line
}
