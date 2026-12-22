# The Recloaks

[Watch the grid](Recloaks-Grid.mp4) · [See the lineup](Recloaks-Lineup.png) · [Download the single-file module](Recloaks.mjs)

The crown has 13 blocks. Six become the face, two become hands, two become feet, and the other three form the crest and torso. The order changes with each silhouette.

| Left | Center | Right |
| --- | --- | --- |
| Sol raises both arms | Kite banks and glides | Tide paddles and kicks |
| Ember jabs and ducks | Regent bows | Clover unfolds |
| Flurry skates | Rally sprints and skids | Luna stretches and floats |

## Put one character in a scene

Copy [Recloaks.mjs](Recloaks.mjs) next to your script. It includes the motion, emblems and shader. You can sample poses without installing anything.

```js
import { recloak } from "./Recloaks.mjs"

const pose = recloak("Regent", 3.8, { wakeAt: 0.4 })
console.log(pose.blocks.map(block => block.position))
```

The clock runs in seconds. Use `frame / fps` to scrub through a shot. Each character unfolds over 2.35 seconds, moves for 5.6 seconds and returns to the crown over another 2.35 seconds. The grid starts each character 0.1 seconds after the last.

Set `sleepAt: Infinity` to keep the character awake. For a still pose, use `recloak("Regent", 0, { power: 1, actionTime: 3.04 })`. Set `ink: "black"` for a dark crown on a light background.

For your own geometry, assign each block’s `position`, `quaternion` and `scale` to a rounded cube. A full block is one unit wide. Positive Y points up and positive Z faces the camera. The quaternion order is XYZW.

For the original look, use a square target in a vgpu 0.7.0 scene. Create the layer once. Here `gpu` is your existing device.

```js
import * as api from "vgpu/node"
import { createRecloakLayer, recloak } from "./Recloaks.mjs"

const target = api.target(gpu, { size: [1024, 1024], format: "rgba8unorm" })
const layer = await createRecloakLayer(api, gpu, target)
layer.draw(recloak("Ember", 3.2))
```

Read `target.color` for a transparent image. If you already call `api.frame`, use `layer.update(pose)` first and then `f.pass(target, layer.pass)` inside that frame.

## Rebuild the loop

Use Node.js 26, a WebGPU-capable machine and FFmpeg with libx264. From this folder run

```sh
npm ci
npm run render
npm run bundle
```

Open `rendered/Recloaks-Grid.mp4` for the 12-second loop at 1440 × 1440 and 50 fps. Copy `rendered/Recloaks.mjs` to use your changes in another project. The original files stay in place.

To give the cast a new gesture, edit [motion.mjs](src/motion.mjs). Change [colors and stances](src/cast.mjs), [emblems](src/sigils.mjs) or [lighting and bevels](src/friends.wgsl) independently. The [scene](src/scene.mjs) sets the order and the stagger. The [exporter](film.mjs) renders one frame at a time with vgpu.
