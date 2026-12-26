---
name: add-project
description: Adds or updates a project, role or fact about Rishi on the site. Use when he finishes a block, joins a team, publishes a repo or says something on the site is out of date.
argument-hint: [project name or repo path]
---

All facts live in `src/content.ts`. Usually that is the only file to change.

1. **Find the facts.** Read the repo if there is one: README, RTL, testbench, results. Then ask Rishi for what is missing.
   For RTL work, ask only for what you couldn't find:
   - What does the block do, and what did he personally build?
   - How was it verified? Directed tests, constrained random, assertions, coverage, formal?
   - What did synthesis or simulation say? Frequency, area, power, latency, coverage.
   - What bug took the longest to find? This is often the best line on the page.
2. **Pick the folder.** `silicon` for RTL and architecture, `embedded` for boards and firmware, `software` for the rest.
   Put the strongest project first: the window opens on it.
3. **Write it.** One sentence of summary, then two to four points. Start each point with a verb.
   Give a number only if you saw it in a report or Rishi told you, and say what it was measured on.
4. **Check who can see it.** Ask before naming anything from a private repo, a lab or an employer.
5. Run `pnpm check`, then open the folder on the site and read it once as a hiring manager would.

Never fill a gap with something plausible. Leave it out and tell Rishi what is missing.
