import { useSyncExternalStore } from 'react'
import { Desktop } from './desktop/Desktop'
import { Quick } from './Quick'

const watchHash = (changed: () => void) => {
  addEventListener('hashchange', changed)
  return () => removeEventListener('hashchange', changed)
}

/** The address picks the view, so every view has a link: #quick, #garden, or the meadow for anything else. */
export function App() {
  const hash = useSyncExternalStore(watchHash, () => location.hash)
  return hash === '#quick' ? <Quick /> : <Desktop garden={hash === '#garden'} />
}
