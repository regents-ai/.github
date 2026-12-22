# Ten films made with vgpu and Anime.js

[Back to the Recloaks and the repo guide](../README.md)

[Watch the 20-second reel](Regents-vgpu.mp4) · [See the cut list](reel.mjs)

The reel opens on *Escape Velocity* and closes on *Assembly*. Each film gets exactly two seconds. To rebuild it, run `node reel.mjs` in this folder with FFmpeg and libx264 installed. The script reads the ten MP4s below and writes `rendered/Regents-vgpu.mp4`. Change a start frame in [reel.mjs](reel.mjs) to choose another moment.

Open a still to watch its film. Each row links to the code for that shot. The nine 12-second films share a [timeline](render.mjs), [scene setup](studio.wgsl) and [final pass](finish.wgsl). You can swap the middle shader to make a different film.

| Preview | Film | How it works |
| --- | --- | --- |
| [![Gold crown](regents.jpg)](regents.mp4) | [Assembly](regents.mp4) · Regents | A [wave of tiles](regents.wgsl) recedes and leaves 13 squares standing. |
| [![Crown above two valleys](basins.jpg)](basins.mp4) | [Idea Basins](basins.mp4) · Techtree | [The path](basins.mjs) crosses a ridge at nine seconds. [Cubes](basins-blocks.wgsl) form the landscape and a [second pass](basins-grade.wgsl) adds titles and a live readout. |
| [![Silk around a dark sphere](cloak.jpg)](cloak.mp4) | [Event Horizon](cloak.mp4) · Cloak | [Threads](cloak.wgsl) close like an iris around a black sphere. |
| [![Yellow path over green peaks](techtree.jpg)](techtree.mp4) | [High Ground](techtree.mp4) · Techtree | A flat [contour map](techtree.wgsl) tilts up as a trail climbs to the summit. |
| [![Blue and porcelain keys](keyfleet.jpg)](keyfleet.mp4) | [Formation](keyfleet.mp4) · Keyfleet | [Porcelain keys](keyfleet.wgsl) rotate into place one by one. |
| [![Copper and blue braid](patchbay.jpg)](patchbay.mp4) | [Cross Talk](patchbay.mp4) · Patchbay | [Two braids](patchbay.wgsl) meet and carry a pulse of light across a gap. |
| [![Glowing ring in a star field](autolaunch.jpg)](autolaunch.mp4) | [Escape Velocity](autolaunch.mp4) · Autolaunch | [A disc of dust](autolaunch.wgsl) bends around a point of light before the stars stretch into streaks. |
| [![Nested glass frames](mobile.jpg)](mobile.mp4) | [Pocket Space](mobile.mp4) · Regents Mobile | [A corridor of glass](mobile.wgsl) folds into a single screen. |
| [![Green whorl of ink](siwa.jpg)](siwa.mp4) | [Imprint](siwa.mp4) · SIWA | [Ink lines](siwa.wgsl) gather into a fingerprint as a scan passes over them. |
| [![Turquoise bead and gold rings](protocol.jpg)](protocol.mp4) | [Equilibrium](protocol.mp4) · Protocol | A falling bead sets [nested rings](protocol.wgsl) in motion. |

## Render a film

Use Node.js 26, a WebGPU-capable machine and FFmpeg with libx264. From this folder run

```sh
npm ci
npx playwright install chromium --only-shell
npm run render -- regents
```

Open `rendered/regents.mp4`. The renderer uses vgpu 0.6.0 to draw the frames and Anime.js 5 to set the time. Chromium lays out the text with [Geist](fonts/OFL.txt). The MP4s play without WebGPU.

To see six stills before a full export, run `npm run render -- --proof basins`. Use any [film ID](films.json) in place of `basins`, or run `npm run render` for all ten. New exports go in `rendered/` at 1280 × 720 and 30 fps.

*Idea Basins* runs for 24 seconds. Its 193 × 161 grid gives each of 31,073 cubes a height based on the loss at that point. Try changing `kick` in [basins.mjs](basins.mjs) to `[0, 0]` and render it again. Without the uphill push, the crown stays in the first valley.
