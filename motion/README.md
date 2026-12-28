# Motion source

Everything animated on the profile is made here.

- `engine.js`: WebGL2 renderer (lines and polygons in HDR, bloom, crisp text on top)
- `hero.js`, `panels.js`: the seven films
- `render.mjs`: `PW=<path to playwright-core> node motion/render.mjs hero frames/`, then encode:
  `ffmpeg -framerate 24 -i frames/%04d.png -c:v libwebp_anim -q:v 16 -loop 0 -pix_fmt yuv420p assets/hero.webp` (hero and airwave are 24 fps, the others 20)
- `graphics.mjs`: the SVG pieces
- `contributions.mjs`: the 3D contribution chart, redrawn daily by the workflow

Fonts are subsets of Archivo and JetBrains Mono (SIL Open Font License).
