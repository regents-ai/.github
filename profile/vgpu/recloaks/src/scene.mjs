import { Resvg } from "@resvg/resvg-js"
import { recloak, painter, names, defaults, stagger } from "./recloaks.mjs"
import { svg } from "./sigils.mjs"
export { seconds, active, stagger, period, defaults } from "./recloaks.mjs"
export function texture() {
  return Buffer.concat(svg.map((icon) => new Resvg(icon).render().pixels))
}
export function scene(api, gpu, dest, shader) {
  const grid = painter(api, gpu, dest, shader, texture(), 3)
  return {
    compile: grid.compile,
    draw({ time, builds = defaults }) {
      grid.draw(
        builds.map((id, i) =>
          recloak(names[id], time, { wakeAt: stagger * i, ink: i % 2 ? "black" : "white" }),
        ),
      )
    },
  }
}
