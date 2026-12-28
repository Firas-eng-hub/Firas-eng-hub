# Motion source

Everything animated on the profile is made here.

- `theme.js`: the Constellation identity. Every colour, and the F symbol, is set here
- `engine.js`: WebGL2 renderer (lines and polygons in HDR, bloom, crisp text on top)
- `hero.js`, `panels.js`: the eight films
- `render.mjs`: `PW=<path to playwright-core> node motion/render.mjs hero frames/`, then encode:
  `ffmpeg -framerate 24 -i frames/%04d.png -c:v libwebp -q:v 12 -loop 0 -pix_fmt yuv420p assets/hero.webp` (hero, airwave and chess are 24 fps, the others 20). Keep `libwebp`: `libwebp_anim` leaves blocky ghosts behind moving shapes
- `graphics.mjs`: the SVG pieces, including the symbol (`assets/mark.svg`; `assets/avatar.png` is the profile picture)
- `text.mjs`: the still reading panels (`assets/text`), each with a phone version. Edit the words there
- `contributions.mjs`: the 3D contribution chart, redrawn daily by the workflow

Fonts are subsets of Space Grotesk (SIL Open Font License).
