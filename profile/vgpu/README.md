# What we built with vgpu at Regents

[![A star folds into a glowing ring. In the last scene, a wave of gold tiles leaves the Regents crown.](films/reel.webp)](films/Regents-vgpu.mp4)

**Ten films in 20 seconds** · [Full-size MP4](films/Regents-vgpu.mp4) · [All ten films and their code](films/README.md) · [How we cut the reel](films/reel.mjs)

## Meet the Recloaks

Watch the middle row. Ember throws a jab, Regent takes a bow, and Clover blooms. Give them a few seconds and each one folds back into the same 13 blocks of our crown.

[![Nine crowns break into colorful block mascots and fold back into crowns on a black and white grid.](recloaks/preview.gif)](recloaks/Recloaks-Grid.mp4)

**The Recloaks** · [Watch the 12-second loop](recloaks/Recloaks-Grid.mp4) · [Meet all nine](recloaks/Recloaks-Lineup.png) · [Get the code](recloaks/README.md)

## Borrow the foil

The part we wanted from vgpu’s [Holographic Card](https://vgpu.sh/examples/holographic-card) was the way light moves across the foil. We kept the grain and reflections, swapped the triangle for our crown, and left the lettering in HTML. You can [see the 13 squares in the shader](https://github.com/regents-ai/design-system/blob/main/regent_ui/assets/js/holographic_card.mjs#L121-L136).

That’s what we like about [vgpu/registry](https://vgpu.sh/registry). You can give an agent a working example and point to the one thing you want to keep.

For the Recloaks, that piece is the [motion](recloaks/src/motion.mjs). Pass a character and a time to `recloak()` to get the position and rotation of every block. You can use those poses with your own materials or [draw the whole character](recloaks/Recloaks.mjs), right down to the emblem on its chest.

## Nine public project repos with vgpu code

| Repo | What to look for |
| --- | --- |
| [design-system](https://github.com/regents-ai/design-system/blob/main/regent_ui/assets/js/holographic_card.mjs) | Tilt the foil and the engraved crown catches the light. |
| [regents](https://github.com/regents-ai/regents/blob/main/platform/assets/js/datascape/renderer.ts) | Glowing panels and sparks surround the crown. The same site draws [Cloak’s four modes](https://github.com/regents-ai/regents/blob/main/platform/assets/js/cloak/journey/shader.ts). |
| [ash-template](https://github.com/regents-ai/ash-template/blob/main/platform/assets/js/particle_field/renderer.ts) | 80,000 grains fly from one shape to another. Change the target in flight and they keep their momentum. |
| [keyfleet](https://github.com/regents-ai/keyfleet/blob/main/platform/assets/js/worldline/renderer.ts) | Planets trace a helix through a fleet’s history. |
| [chainagent](https://github.com/regents-ai/chainagent/blob/main/platform/assets/js/telemetry/chain_vgpu.ts) | Pulses of light follow the connections between events. |
| [techtree](https://github.com/regents-ai/techtree/blob/main/platform/assets/js/marketing/field.ts) | Dots swell under the pointer and [contour lines drift across the cards](https://github.com/regents-ai/techtree/blob/main/platform/assets/js/marketing/scenes.ts). |
| [patchbay](https://github.com/regents-ai/patchbay/blob/main/platform/assets/js/activity_pulse/renderer.ts) | A single wave crosses the activity strip, then the squares go still. |
| [autolaunch](https://github.com/regents-ai/autolaunch/blob/main/platform/assets/js/home_cells.ts) | The pointer steers a different pattern of colored symbols on each product card. |
| [uplift-factory](https://github.com/regents-ai/uplift-factory/blob/main/platform/assets/js/world_cube/renderer.ts) | Each face of a cube opens into a room. This example comes from [ash-template](https://github.com/regents-ai/ash-template/blob/main/platform/assets/js/world_cube/shader.ts). |

Two more places to see the artwork are an [earlier GitHub profile banner](https://github.com/regents-ai/.github/commit/6d36f370f28fe0dd8a67a908eefe3cb977848490) and [Cloak’s prism](https://github.com/regents-ai/cloak/blob/main/shaders/regents_prism.wgsl). The prism shader works with vgpu. [Cloak on Mac](https://github.com/regents-ai/cloak/blob/main/app/Sources/RegentsCloak/Regents/RegentsCrownShaderCard.swift) draws it with Metal.

## Ten short films from the studio

| [![A crown rises from gold tiles](films/regents.jpg)](films/regents.mp4) | [![A multicolored crown above a landscape of cubes](films/basins.jpg)](films/basins.mp4) | [![Copper and blue strands twist together](films/patchbay.jpg)](films/patchbay.mp4) |
| --- | --- | --- |
| [Assembly](films/regents.mp4) · [Code](films/regents.wgsl) | [Idea Basins](films/basins.mp4) · [Code](films/basins.mjs) | [Cross Talk](films/patchbay.mp4) · [Code](films/patchbay.wgsl) |

In *Assembly*, thirteen gold tiles rise out of a wave. In *Idea Basins*, the crown gets stuck in the first of two valleys carved into 31,073 cubes. Nine seconds in, a push sends it over the ridge.

[Watch all ten films and render your own](films/README.md) · [How we use vgpu with coding agents](https://github.com/regents-ai/ash-template/blob/main/skills/vgpu-island/SKILL.md)
