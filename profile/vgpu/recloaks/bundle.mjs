import { texture } from "./src/scene.mjs"
import { shader } from "./src/node.mjs"
import { gzipSync } from "node:zlib"
import { build } from "esbuild"
import { mkdirSync, writeFileSync } from "node:fs"
const entry = `
import {painter} from './src/recloaks.mjs'
export {recloak,names} from './src/recloaks.mjs'
export async function createRecloakLayer(api,gpu,target){
 const stream=new Blob([Uint8Array.from(atob(art),ch=>ch.charCodeAt(0))]).stream()
 const bytes=new Uint8Array(await new Response(stream.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
 const layer=painter(api,gpu,target,shader,bytes,1)
 await layer.compile()
 return {pass:layer.pass,update:pose=>layer.update([pose]),draw:pose=>layer.draw([pose])}
}
`
const rig = await build({
  stdin: { contents: entry, resolveDir: process.cwd() },
  platform: "neutral",
  target: "es2022",
  format: "esm",
  bundle: true,
  write: false,
})
const header = `/**
 * Recloaks | sample by absolute video time in seconds
 *
 * const pose = recloak('Regent', frame / fps, { wakeAt: 1, sleepAt: 9 })
 * pose.blocks.forEach((block, i) => nodes[i].set(block))
 * Or, to use the exact original lighting and decals on a transparent texture,
 * const layer = await createRecloakLayer(api, gpu, squareTarget) // once
 * layer.draw(pose) // each frame, outside any other api.frame
 *
 * Set power (0 to 1) and actionTime (seconds) to direct a shot by hand.
 * The controls are deterministic. No timer, asset download or DOM is needed.
 * Scene axes are Y up and Z forward. A full block is one unit wide.
 */
`
const footer =
  "\n// Prepared VGPU effect and compressed sigil atlas.\nconst shader=" +
  JSON.stringify(shader()) +
  '\nconst art="' +
  gzipSync(texture(), { level: 9 }).toString("base64") +
  '"\n'
mkdirSync("rendered", { recursive: true })
writeFileSync("rendered/Recloaks.mjs", header + rig.outputFiles[0].text + footer)
