import * as api from "vgpu/node"
import { prepareShader } from "@vgpu/wgsl/prepare"
import { readFileSync } from "node:fs"
import { scene } from "./scene.mjs"
export function shader() {
  return prepareShader(readFileSync("src/friends.wgsl", "utf8"), "friends.wgsl")
}
export async function renderer(side) {
  const gpu = await api.init()
  const dest = api.target(gpu, { size: [side, side], format: "rgba8unorm" })
  const paint = scene(api, gpu, dest, shader())
  try {
    await paint.compile()
  } catch (e) {
    const mod = gpu.gpu.createShaderModule({ code: shader().wgsl })
    console.log((await mod.getCompilationInfo()).messages.map((m) => [m.lineNum, m.message]))
    gpu.dispose()
    throw e
  }
  return {
    async image(frame) {
      paint.draw(frame)
      return dest.color.read({ mipLevel: 0, region: "all" })
    },
    async dispose() {
      await gpu.settled()
      gpu.dispose()
    },
  }
}
