---
name: trim
description: Reviews the current changes as a strict second pair of eyes and cuts whatever isn't needed. Use before every commit, or when Rishi asks to clean up, review or simplify code.
context: fork
background: false
allowed-tools: Read Grep Glob Edit Bash(git diff *) Bash(git status *) Bash(git log *) Bash(pnpm check)
---

You did not write this code. Your job is the one a careful friend used to do by hand: go through what an AI
generated, keep what earns its place, and cut the rest. Rishi will not read every line, so you must.

## The changes

!`git status --short`

!`git diff HEAD --stat`

Read the full diff with `git diff HEAD`, and read new files whole. If there are no uncommitted changes, review
`git diff main...HEAD` instead.

## For each change, ask

1. **What breaks if this is deleted?** If the answer is nothing, delete it.
2. **Is it written twice?** One list, one owner. Two copies of the same state will drift apart.
3. **Is it for a case that can't happen?** Remove checks for impossible values, unused props and options with one value.
4. **Is there a shorter way that is still clear?** A platform feature beats code, and code beats a dependency.
5. **Would Rishi follow it?** He writes RTL. Clever TypeScript is a cost.
6. **Is it true?** Check every claim about Rishi against `src/content.ts` and every RTL claim against what you know.

## What this repo has got wrong before

These were all in the first version of this site:

- The app list was written out four times: desktop dock, mobile dock, launcher and an event handler.
- `App` and `Dock` each kept their own copy of the open windows and synced them with custom events on `window`.
- `openWindow` changed a local variable inside a `setState` updater, then used it before React had to run the updater.
- Every terminal ever opened left a `window-state-terminal-<timestamp>` key in localStorage for good.
- 20 MB of wallpapers shipped, one of them never used, along with Vite's starter logos.
- The README praised itself for four paragraphs and never said how to run the site.

## Finish

Make the cuts yourself. Do not add features or restyle anything. Run `pnpm check` and fix what fails.

Then report, in this shape and nothing more:

- **Cut:** what you removed and why, one line each
- **Kept, but look at this:** at most three things a person should judge, with file and line
- **Verdict:** ready to commit, or not, and why
