import { useSyncExternalStore } from 'react'
import { Desktop } from './desktop/Desktop'
import { Quick } from './Quick'

const watchHash = (changed: () => void) => {
  addEventListener('hashchange', changed)
  return () => removeEventListener('hashchange', changed)
}

/** The address picks the view, so every view has a link: #meadow, #garden, #quick, or the calm home page for anything else. */
export function App() {
  const hash = useSyncExternalStore(watchHash, () => location.hash)
  if (hash === '#quick') return <Quick />
  return <Desktop look={hash === '#meadow' ? 'meadow' : hash === '#garden' ? 'garden' : 'home'} />
}
