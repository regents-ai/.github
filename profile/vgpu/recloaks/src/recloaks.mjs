import { paint, names, lineup, ears } from "./cast.mjs"
import { sigil, svg, icons } from "./sigils.mjs"
import { sample, ramp } from "./motion.mjs"
export { names }
const rgb = (s) => s.match(/../g).map((s) => parseInt(s, 16) / 255)
const colors = paint.map((p) => p.slice(1).map(rgb))
export const seconds = 2.35,
  active = 5.6,
  stagger = 0.1,
  period = 12
export const defaults = lineup
const stride = 40 * 4

// Convert the screen-space pose into a right-handed scene with +Y up and +Z toward the camera.
// The shader rotates local Y, then X, then Z. Quaternions are XYZW.
function orientation(x, y, z) {
  const [a, b, c] = [x, y, z].map((v) => Math.cos(v / 2)),
    [i, j, k] = [x, y, z].map((v) => Math.sin(v / 2))
  return [
    c * i * b - k * a * j,
    c * a * j + k * i * b,
    k * a * b + c * i * j,
    c * a * b - k * i * j,
  ]
}

export function recloak(name, time, options = {}) {
  const id = names.indexOf(name)
  if (id < 0) throw RangeError("Choose one of " + names.join(", "))
  const {
    wakeAt = 0,
    duration = seconds,
    sleepAt = wakeAt + duration + active,
    ink = "white",
  } = options
  const auto = Math.min((time - wakeAt) / duration, 1 - (time - sleepAt) / duration)
  const power = Math.max(0, Math.min(1, options.power ?? auto))
  const phase = Math.max(0, options.actionTime ?? Math.min(time, sleepAt) - wakeAt - duration)
  const t = phase % active
  const [shell, lower, trim, chest, glove, feet] = colors[id]
  const { blocks, depth } = sample(id, power, t)
  const single = ears[id].length === 1
  const room = 246 + 25 * ramp(power, 0.37, 0.62)
  let extent = 0
  const parts = blocks.map(([x, y, angle, k], j) => {
    const paintColor =
      j < 3
        ? shell
        : j < 6
          ? lower
          : j === 6 || (!single && j === 7)
            ? trim
            : j < 9
              ? chest
              : j < 11
                ? glove
                : feet
    const index = sigil(id, j)
    const start = j === 4 ? 0.505 : 0.56
    const [polish, , yaw, pitch] = depth[j]
    const base = ink === "black" ? 0 : 1
    const color = paintColor.map((v) => base + (v - base) * polish)
    const opacity = index ? ramp(power, start, start + 0.16) : 0
    const roll = (angle * Math.PI) / 180
    const span = Math.abs(Math.cos(roll)) + Math.abs(Math.sin(roll))
    extent = Math.max(extent, Math.max(Math.abs(x), Math.abs(y)) + k * (18.9 * span + 1.1))
    const z =
      ramp(power, 0.415, 0.93) *
      (j === 9 || j === 10 ? 0.23 : j === 6 || (!single && j === 7) ? -0.09 : 0)
    return {
      id: j,
      position: [x / 34, -y / 34, z],
      quaternion: orientation(-pitch, yaw, -roll),
      scale: [k, k, (k * (5.4 + 21.6 * polish)) / 34],
      radius: (k * (2.667 + 1.833 * polish)) / 34,
      color,
      paintColor,
      polish,
      sigil: icons[index - 1] ?? null,
      svg: svg[index - 1] ?? null,
      opacity,
      angles: [roll, yaw, pitch],
      index,
    }
  })
  const size =
    room + Math.log1p(Math.exp((extent * 2 + 8 - room) / 5)) * 5 * ramp(power, 0.39, 0.58)
  return {
    name,
    power,
    ink,
    blocks: parts,
    size,
    beamStrength: ramp(power, 0.01, 0.068) * (1 - ramp(power, 0.394, 0.48)),
    beamX: (-133 + 560 * power) / 34,
  }
}

function writePose(buffer, offset, pose, side) {
  const { size, power, ink, blocks } = pose
  buffer.set([size, size / side, power, ink === "black" ? 1 : 0], offset)
  for (const b of blocks) {
    const [x, y] = b.position,
      [roll, yaw, pitch] = b.angles
    buffer.set(
      [
        x * 34,
        -y * 34,
        roll,
        b.scale[0],
        ...b.paintColor,
        b.index,
        b.polish,
        b.opacity,
        yaw,
        pitch,
      ],
      offset + 4 + 12 * b.id,
    )
  }
}

export function painter(api, gpu, dest, shader, bytes, dim) {
  const atlas = api.storage(gpu, bytes.byteLength, "read")
  atlas.write(bytes)
  const buffer = new Float32Array(stride * dim * dim)
  const poses = api.storage(gpu, buffer.byteLength, "read")
  const pass = api.effect(gpu, shader, { set: { poses, atlas } })
  function update(frames) {
    frames.forEach((frame, i) => writePose(buffer, i * stride, frame, dest.size[0] / dim))
    poses.write(buffer)
  }
  return {
    pass,
    update,
    compile: () => pass.compile(dest),
    draw(frames) {
      update(frames)
      api.frame(gpu, (f) => f.pass(dest, pass))
    },
  }
}
