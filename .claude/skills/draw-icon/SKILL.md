---
name: draw-icon
description: Draws or edits a 32x32 pixel icon in the site's style. Use when a new app needs an icon or when Rishi wants one changed.
argument-hint: [what to draw]
---

Icons are drawn with code, looked at, and drawn again. Expect three rounds.

## Style

- 32x32, shown at 64x64. Transparent background, one-pixel `ink` outline around the whole shape.
- Light comes from the top left. Every surface has a light, a base and a dark shade.
- Boxes are seen from the front with the top and right sides showing. Flat things lie down in isometric view.
- Colors come from the palette in `icon.py` and nowhere else.
- Draw the physical thing, not a symbol of it. The computer is a specific old beige PC, not "a computer".
- It must be an original drawing. Never copy an icon from an operating system, a game or another site.

## Steps

1. Write a short throwaway script outside the repo that imports the helpers:

   ```python
   import sys
   sys.path.insert(0, '.claude/skills/draw-icon')
   from icon import Icon

   i = Icon()
   i.box(2, 22, 23, 29, depth=5, front='plastic', top='plastic-light', side='plastic-dark')
   i.rect(13, 24, 21, 25, 'plastic-shadow')
   i.save('src/icons/name.png')
   ```

2. Run `python3 .claude/skills/draw-icon/icon.py`. It checks every icon and writes `/tmp/icons.png`, a sheet at 1x and 5x.
3. Look at the sheet. At 1x, can you tell what it is in half a second? Does it sit well next to the others?
4. Fix and repeat. Then show Rishi the sheet before wiring the icon into `src/apps/registry.tsx`.

Needs Pillow (`pip install pillow`).
