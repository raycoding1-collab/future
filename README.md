# One zoom to 2031

A two and a half minute animated film about what AI could do by the end of 2031. It is one continuous zoom, from a molecule out to the Earth and then into the open question of AGI.

**The visual rule:** solid objects exist today, hand-drawn lines are forecasts.

- **Watch:** open `index.html` in a browser (no build step, no server), or play `one-zoom-to-2031.mp4`.
- **Controls:** space plays and pauses, left and right arrows jump between parts.
- **Sources:** every claim, its likelihood and its links are below the film, and in `js/content.js`.

| File | What it holds |
| --- | --- |
| `js/content.js` | All text, likelihoods and sources |
| `js/scenes-a.js`, `js/scenes-b.js` | The ten 3D scenes, all generated in code |
| `js/film.js` | Timeline, camera, zoom transitions, player |
| `js/lib.js` | Clay materials and the ink-line shader |
| `js/sound.js` | The generated score |
| `tools/render-video.cjs` | Renders the MP4 |
| `tools/make-land.cjs` | Builds the globe data |

Uses [three.js](https://threejs.org) (MIT), the Jost typeface (OFL) and Natural Earth land data (public domain).
