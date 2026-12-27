# rishi-mad.github.io

My portfolio: a Linux-style desktop that sits on a meadow, which sits on a chip. The butterflies are RTL bugs. Click to catch them. Scroll down to follow the wires to the chip.

`#pong` runs my Pong RTL in the browser, `#layout` shows pictures of its wiring and `#hunt` is a waveform debugging game.

Add `#garden` to the address for a second look, or `#quick` for one plain page.

```sh
pnpm install
pnpm dev     # run it
pnpm check   # lint, dead code, tests, build, size budget
```

Pushing to `main` runs the checks and deploys. To change what the site says about me, edit `src/content.ts`.

## Working on it with Claude Code

| Command | What it does |
| --- | --- |
| `/add-project` | Turns a repo or a few answers into a project entry |
| `/draw-icon` | Draws a new 32x32 icon in the same style |
| `/trim` | Reviews the changes with fresh eyes and cuts what isn't needed |

Fonts are [Departure Mono](https://departuremono.com) and [DejaVu Sans](https://dejavu-fonts.github.io). Their licenses are in `src/fonts`.
