import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { appIds, isApp, type AppId } from './registry'
import { complete, run } from './shell'

type Entry = { prompt: string; line: string; out: string }
const promptFor = (cwd: string) => `rishi@purdue:~${cwd && `/${cwd}`}$`

export function Terminal({ open }: { open: (id: AppId) => void }) {
  const [log, setLog] = useState<Entry[]>([])
  const [cwd, setCwd] = useState('')
  const [line, setLine] = useState('')
  const [recall, setRecall] = useState(0) // how many commands back the up arrow has gone
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    // Braces matter: scrollIntoView returns a promise in newer browsers, and React would treat it as cleanup.
    input.current?.scrollIntoView({ block: 'nearest' })
  }, [log])

  const submit = () => {
    const result = run(line, cwd, appIds)
    setLog(result.clear ? [] : [...log, { prompt: promptFor(cwd), line, out: result.out }])
    setCwd(result.cwd)
    setLine('')
    setRecall(0)
    if (result.open && isApp(result.open)) open(result.open)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter') submit()
    else if (event.key === 'Tab' && line) {
      event.preventDefault()
      setLine(complete(line, cwd, appIds))
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault()
      const back = Math.min(log.length, Math.max(0, recall + (event.key === 'ArrowUp' ? 1 : -1)))
      setRecall(back)
      setLine(log.at(-back)?.line ?? '')
      if (back === 0) setLine('')
    }
  }

  return (
    <div className="terminal" onClick={() => getSelection()?.isCollapsed && input.current?.focus()}>
      <p>Type help for the commands.</p>
      <div role="log">
        {log.map((entry, i) => (
          <div key={i}>
            <span className="prompt">{entry.prompt}</span> {entry.line}
            {entry.out && <pre>{entry.out}</pre>}
          </div>
        ))}
      </div>
      <label>
        <span className="prompt">{promptFor(cwd)}</span>
        <input
          ref={input}
          autoFocus
          aria-label="Command"
          autoCapitalize="off"
          autoComplete="off"
          spellCheck={false}
          value={line}
          onChange={(event) => setLine(event.target.value)}
          onKeyDown={onKeyDown}
        />
      </label>
    </div>
  )
}
