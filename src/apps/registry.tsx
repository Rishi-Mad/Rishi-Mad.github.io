// The one list of apps. Desktop icons, the menu, the terminal and #links all read it.
import type { ReactNode } from 'react'
import { folders } from '../content'
import embedded from '../icons/embedded.png'
import jar from '../icons/bugs.png'
import hunt from '../icons/hunt.png'
import layout from '../icons/layout.png'
import mail from '../icons/mail.png'
import pc from '../icons/pc.png'
import pong from '../icons/pong.png'
import silicon from '../icons/silicon.png'
import terminal from '../icons/terminal.png'
import waves from '../icons/waves.png'
import { About } from './About'
import { BugJar } from './BugJar'
import { Folder } from './Folder'
import { Hunt } from './Hunt'
import { Layout } from './Layout'
import { Mail } from './Mail'
import { Pong } from './Pong'
import { Terminal } from './Terminal'
import { Waves } from './Waves'

export type AppId = 'about' | 'silicon' | 'embedded' | 'pong' | 'layout' | 'hunt' | 'waves' | 'terminal' | 'bugs' | 'contact'

type AppContext = { open: (id: AppId) => void; caught: string[]; prey: string; hunt: (bug: string) => void }

type App = { title: string; icon: string; w: number; h: number; render: (ctx: AppContext) => ReactNode }

export const apps: Record<AppId, App> = {
  about: { title: 'About Rishi', icon: pc, w: 640, h: 620, render: ({ open }) => <About open={open} /> },
  silicon: { title: folders.silicon.title, icon: silicon, w: 760, h: 470, render: () => <Folder id="silicon" /> },
  embedded: { title: folders.embedded.title, icon: embedded, w: 700, h: 420, render: () => <Folder id="embedded" /> },
  pong: { title: 'Pong chip', icon: pong, w: 560, h: 720, render: () => <Pong /> },
  layout: { title: 'Chip layout', icon: layout, w: 760, h: 700, render: () => <Layout /> },
  hunt: { title: 'Bug hunt', icon: hunt, w: 620, h: 600, render: ({ prey }) => <Hunt key={prey} first={prey} /> },
  waves: { title: 'Waves', icon: waves, w: 760, h: 476, render: () => <Waves /> },
  terminal: { title: 'Terminal', icon: terminal, w: 620, h: 400, render: ({ open }) => <Terminal open={open} /> },
  bugs: { title: 'Bug jar', icon: jar, w: 560, h: 480, render: ({ caught, hunt }) => <BugJar caught={caught} hunt={hunt} /> },
  contact: { title: 'Contact', icon: mail, w: 420, h: 270, render: () => <Mail /> },
}

export const appIds = Object.keys(apps) as AppId[]
export const isApp = (id: string): id is AppId => Object.hasOwn(apps, id)
