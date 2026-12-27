# Rishi's portfolio

A Linux-style desktop about ASIC design and verification. React, TypeScript, Vite and plain CSS.
React is the only runtime dependency.

## Commands

- `pnpm dev` runs the site locally
- `pnpm check` runs lint, dead-code search, tests, build and size budget. Work is done when this passes.

## Where things live

- `src/content.ts` holds every fact about Rishi. Nothing about him is written anywhere else.
- `src/bugs.ts` lists the butterflies. Each one is an RTL bug.
- `src/apps/registry.tsx` is the one list of apps. Icons, menu, terminal and `#links` read from it.
- `src/App.tsx` picks the view from the address: the meadow, `#garden` or `#quick`. Their styles are in `src/looks.css`.
- `src/chip/` is the Pong chip. `pong.wasm` is its RTL, compiled. It is generated, so never edit it by hand.
- `src/layout/` holds one picture per metal layer of the Pong chip.
- `src/apps/cases.ts` holds the broken waveforms. Its test checks each one against its rule.
- `src/desktop/` is the window manager. `src/meadow/` is the wallpaper and the butterflies.
- `src/icons/` holds 32x32 PNGs, shown at 2x.

## Rules

- Write the smallest change that does the job. Prefer deleting code to adding it.
- Do not add a dependency, a setting or a "just in case" branch unless Rishi asks for it.
- Do not invent facts, numbers or dates about Rishi. If something is missing, ask him.
- Never add chip design files (GDSII, LEF, DEF, netlists) or shape data taken from them. Pictures only.
- RTL claims must be right. Hardware engineers read this site.
- Comments say why, never what. No console logging.
- Copy is plain and short, in sentence case, with no hype.
- Motion must stop under `prefers-reduced-motion`.

Before a commit, run `/trim`.
