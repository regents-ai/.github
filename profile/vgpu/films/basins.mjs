// Idea Basins. The parameter plane is the sea, and height is a strictly
// increasing compression of loss so even the distant ridges fit in the frame.
import { createTimeline } from "animejs"
import { draw, effect, frame, sampler, storage, target, texture, uniforms } from "vgpu/node"
import { prepareShader } from "@vgpu/wgsl/prepare"
import { readFileSync } from "node:fs"

const scale = 36
const loss = (x, y) => (x - 1) ** 2 * ((x + 1) ** 2 + 0.1 * (x + 2)) + y * y
const elevation = (l) => (19 * l) / (1 + 0.54 * l)
const lerp = (a, b, k) => a + (b - a) * k
const ease = (x) => x * x * (3 - 2 * x)
const clamp = (x) => Math.max(0, Math.min(1, x))
const ramp = (t, a, b) => ease(clamp((t - a) / (b - a)))

// One deliberate perturbation separates the two runs of gradient descent.
// Interpolate between iterates for the moving camera and the trace.
function descent(x, y) {
  const points = [[x, y]]
  for (let i = 0; i < 48; i++) {
    x -= 0.1 * (x * x - 1) * (4 * x + 0.3)
    y -= 0.1 * 2 * y
    points.push([x, y])
  }
  return (u) => {
    const f = 4 * u + 44 * u ** 4
    const i = Math.min(Math.floor(f), 47)
    return points[i].map((p, axis) => lerp(p, points[i + 1][axis], f - i))
  }
}

const local = descent(-0.43, 1.1)
const start = local(1)
const kick = [1.24, -0.62]
const deeper = descent(start[0] + kick[0], start[1] + kick[1])
function position(t) {
  let p
  if (t < 9) p = local(clamp((t - 2) / 5.3))
  else if (t < 14) p = start.map((v, i) => v + kick[i] * ramp(t, 9, 14))
  else p = deeper(clamp((t - 14) / 5.2))
  const l = loss(...p)
  return [p[0] * scale, elevation(l), p[1] * scale, l]
}

// Surface data is baked once. Cell centres, light from the surrounding slopes,
// and time/distance to the path are shared by all frames.
const columns = 193
const rows = 161
function sea(route) {
  const cells = new Float32Array(rows * columns * 8)
  const h = (x, z) => elevation(loss(x / scale, z / scale))
  for (let i = 0; i < columns * rows; i++) {
    const x = (i % columns) - (columns - 1) / 2
    const z = Math.floor(i / columns) - (rows - 1) / 2
    let nearest = Infinity
    let when = 0
    for (let j = 0; j < route.length; j++) {
      const d = (x - route[j][0]) ** 2 + (z - route[j][2]) ** 2
      if (d < nearest) {
        nearest = d
        when = j / 30
      }
    }
    cells.set(
      [
        x,
        h(x, z),
        z,
        Math.sqrt(nearest),
        h(x - 1, z) - h(x + 1, z),
        2,
        h(x, z - 1) - h(x, z + 1),
        when,
      ],
      i * 8,
    )
  }
  return cells
}

function camera(width) {
  const beat = { assemble: 0, escape: 0, arrival: 0, end: 0 }
  const edit = createTimeline({ autoplay: false })
    .add(beat, { assemble: 1, ease: "outCubic", duration: 1700 }, 0)
    .add(beat, { escape: 1, ease: "inOutCubic", duration: 5000 }, 9000)
    .add(beat, { arrival: 1, ease: "outQuad", duration: 4100 }, 18000)
    .add(beat, { end: 1, ease: "inOutCubic", duration: 1290 }, 21900)
  return (t) => {
    edit.seek(t * 1000)
    const [x, y, z, l] = position(t)
    const hover = 6.1 + 0.38 * Math.sin(2.7 * t) + 4.7 * Math.sin(Math.PI * beat.escape)
    const center = [x, y + hover, z, l]
    let yaw, pitch, distance, offset, lean
    if (t < 3.4) {
      const u = t / 3.4
      yaw = -0.94 + u * 0.83
      pitch = 0.13 + 0.42 * u
      distance = 18 + 20 * u
      offset = 0.14 * ramp(t, 0.4, 1.5)
      lean = -0.16 + 0.24 * u
    } else if (t < 6) {
      const u = (t - 3.4) / 2.6
      yaw = 1.25 - 0.91 * u
      pitch = 0.94 - 0.48 * u
      distance = 67 - 20 * u
      offset = 0.125
      lean = 0.14 - 0.22 * u
    } else if (t < 9) {
      const u = (t - 6) / 3
      yaw = 0.4 - u * 1.56
      pitch = 0.25 + 0.27 * u
      distance = 32 - 9 * u
      offset = 0.145
      lean = 0
    } else if (t < 11.7) {
      const u = (t - 9) / 2.7
      yaw = -1.15 + 0.89 * u
      pitch = 0.37 + 0.39 * u
      distance = 23 + 32 * u
      offset = 0.165 - 0.138 * u
      lean = -0.16 * Math.sin(u * Math.PI)
    } else if (t < 14.7) {
      const u = (t - 11.7) / 3
      yaw = -0.21 + 0.41 * u
      pitch = 0.72 + 0.25 * u
      distance = 96 + 13 * Math.sin(u * Math.PI)
      offset = 0
      lean = 0.1 - 0.17 * u
    } else if (t < 18.1) {
      const u = (t - 14.7) / 3.4
      yaw = -1.46 + 2.35 * u
      pitch = 0.36 + 0.64 * u
      distance = 28 + 25 * u
      offset = 0
      lean = -0.24 * Math.sin(u * Math.PI)
    } else if (t < 20.6) {
      const u = (t - 18.1) / 2.5
      yaw = 0.33 - 0.49 * u
      pitch = 0.89 + 0.22 * u
      distance = 91 + 18 * u
      offset = 0
      lean = 0.06 * (1 - u)
    } else {
      const u = (t - 20.6) / 3.4
      yaw = 2.17 + 1.62 * ease(u)
      pitch = 0.74 - 0.24 * ease(u)
      distance = 38 - 13 * ramp(t, 20.6, 23.35)
      offset = 0.16
      lean = 0.12 * Math.sin(u * Math.PI)
    }
    const wide = (t >= 11.7 && t < 14.7) || (t >= 18.1 && t < 20.6)
    const focus = wide ? [0, 10, -3] : center.slice(0, 3)
    const [sy, cy, sp, cp] = [Math.sin(yaw), Math.cos(yaw), Math.sin(pitch), Math.cos(pitch)]
    const forward = [-sy * cp, -sp, -cy * cp]
    const eye = focus.map((v, i) => v - distance * forward[i])
    return {
      eye: [...eye, t],
      forward: [...forward, distance],
      side: [cy, 0, -sy, offset],
      up: [-sy * sp, cp, -cy * sp, lean],
      center,
      rotation: [yaw, pitch, beat.assemble, beat.escape],
      finish: [beat.arrival, beat.end, hover, 1280 / width],
    }
  }
}

async function typeAtlas(gpu, page) {
  const font = new URL("fonts/GeistMono-Regular.woff2", import.meta.url)
  await page.evaluate(async (data) => {
    const face = new FontFace("Mono", "url(data:font/woff2;base64," + data + ")")
    document.fonts.add(await face.load())
  }, readFileSync(font).toString("base64"))

  // Rows correspond to the text calls in basins-grade.wgsl. Row 16 is a
  // fixed-width digit strip for the live loss and the comparison shot.
  const words = [
    "Idea Basins",
    "Local minimum",
    "Uphill step",
    "Gradient descent",
    "Global minimum",
    "Regents",
    "TECHTREE     /     LOSS LANDSCAPE",
    "θ ← θ − η ∇L(θ)",
    "θ += [1.24, -0.62]",
    "θ -= 0.1 * grad(θ)",
    "∇L(θ) = 0",
    "L(θ) ≥ 0",
    "L(θ)",
    "x",
    "y",
    "L = (x² − 1)² + 0.1(x − 1)²(x + 2) + y²",
    "0123456789.−",
    "x, y = θ",
    "dx = (x*x - 1) * (4*x + 0.3)",
    "dy = 2*y",
    "θ -= 0.1 * np.array([dx, dy])",
    "θ = (−1, 0)",
    "θ* = (1, 0)",
    "L(θ*) = 0",
  ]
  const data = await page.evaluate((lines) => {
    const canvas = document.createElement("canvas")
    canvas.width = 2048
    canvas.height = 192 * lines.length
    const ctx = canvas.getContext("2d")
    ctx.fillStyle = "white"
    ctx.textBaseline = "alphabetic"
    lines.forEach((line, i) => {
      ctx.font =
        i < 6 ? "155px Geist" : i === 6 ? "58px Mono" : i === 15 ? "76px Mono" : "112px Mono"
      ctx.letterSpacing = i < 6 ? "-6px" : i === 6 ? "5px" : "0px"
      ctx.textAlign = "left"
      if (i === 16) {
        ctx.textAlign = "center"
        Array.from(line).forEach((digit, n) => ctx.fillText(digit, n * 100 + 50, i * 192 + 144))
      } else ctx.fillText(line, 6, i * 192 + 144)
    })
    const alpha = ctx
      .getImageData(0, 0, canvas.width, canvas.height)
      .data.filter((_, i) => i % 4 === 3)
    let bytes = ""
    for (let i = 0; i < alpha.length; i += 16384)
      bytes += String.fromCharCode(...alpha.subarray(i, i + 16384))
    return btoa(bytes)
  }, words)
  const size = [2048, 192 * words.length]
  const atlas = texture(gpu, {
    kind: "2d",
    size,
    format: "r8unorm",
    usage: ["copy_dst", "texture_binding"],
  })
  gpu.gpu.queue.writeTexture(
    { texture: atlas.gpu },
    Buffer.from(data, "base64"),
    { bytesPerRow: size[0] },
    { width: size[0], height: size[1] },
  )
  return atlas
}

export async function basins({ gpu, page, screen, read }) {
  const shotAt = camera(screen.size[0])
  const path = Array.from({ length: 721 }, (_, i) => position(i / 30))
  const buffer = (values) => {
    const object = storage(gpu, values.byteLength, "read")
    object.write(values)
    return object
  }
  const cells = buffer(sea(path))
  const route = buffer(new Float32Array(path.flat()))
  const view = uniforms(gpu, shotAt(0))
  const scene = target(gpu, { size: screen.size, format: "rgba16float", depth: true, msaa: true })
  const atlas = await typeAtlas(gpu, page)
  const filter = sampler(gpu, { magFilter: "linear", minFilter: "linear" })
  const shader = (name) => {
    const code = prepareShader(read("basins-" + name + ".wgsl"), "basins-" + name + ".wgsl")
    if (code.version !== 2) throw new Error("Expected a v2 shader")
    return code
  }
  const blocks = draw(gpu, {
    shader: shader("blocks"),
    set: { view, cells, route },
    vertices: 36,
    instances: rows * columns + 13 + 720 + 2400,
  })
  const finish = effect(gpu, shader("grade"), {
    set: { view, scene, atlas, linearSampler: filter, route },
  })
  await blocks.compile(scene)
  await finish.compile(screen)
  return {
    samples: [1.7, 4.9, 7.5, 11.7, 16.5, 19.9],
    previews: [7.2, 11.78, 19.9],
    encoding: ["-crf", "18", "-preset", "slow", "-maxrate", "6500k", "-bufsize", "9000k"],
    paint(time) {
      view.set(shotAt(time))
      frame(gpu, (current) => {
        current.pass({ target: scene, clear: [0.009, 0.017, 0.048, 0] }, (pass) =>
          pass.draw(blocks),
        )
        current.pass(screen, finish)
      })
    },
    dispose() {
      blocks.dispose()
      finish.dispose()
      atlas.dispose()
      route.destroy()
      cells.destroy()
    },
  }
}
