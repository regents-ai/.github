import { stance, ears } from "./cast.mjs"
import { grid } from "./grid.mjs"
const TAU = Math.PI * 2,
  deg = TAU / 360
const clamp = (x) => Math.max(0, Math.min(1, x))
const mix = (a, b, t) => a + (b - a) * t
export const ramp = (t, a, b) => {
  const s = clamp((t - a) / (b - a))
  return s * s * (3 - 2 * s)
}
const pulse = (t, a, b) => Math.sin(Math.PI * clamp((t - a) / (b - a))) ** 2
function rotate(v, x, y, d) {
  const s = Math.sin(d * deg),
    c = Math.cos(d * deg),
    u = v[0] - x,
    w = v[1] - y
  v[0] = x + c * u - s * w
  v[1] = y + s * u + c * w
  v[2] += d
}
function move(v, x, y, r = 0) {
  v[0] += x
  v[1] += y
  v[2] += r
}
// Crown cell indices, ordered by their destination on the character.
const offsetEar = [0, 1, 7, 4, 5, 6, 3, 2, 10, 8, 12, 9, 11]
const upper = [3, 1, 7, 4, 5, 6, 0, 2, 10, 8, 12, 9, 11]
const side = [0, 1, 2, 4, 5, 6, 3, 7, 10, 8, 12, 9, 11]
const crest = [0, 5, 2, 4, 10, 6, 1, 9, 11, 3, 7, 8, 12]
const softMax = (a, b) => 0.5 * (a + b + Math.hypot(a - b, 2.2))

export function sample(id, p, t) {
  const mount = ears[id],
    [x, y, z, ...limbs] = stance[id]
  const face = [x, y, z, 1],
    b = []
  const single = mount.length === 1,
    lateral = mount[0][1] > -40
  const order = single ? crest : id === 2 ? offsetEar : lateral ? side : upper
  const a = (t * TAU) / 5.6
  const awake = ramp(t, 0, 0.24) * (1 - ramp(t, 5.12, 5.6))
  const beat = Math.sin(a * 3)
  const hold = (u, v, x, y) => ramp(t, u, v) * (1 - ramp(t, x, y))
  const hit = (u, v) => pulse(t, u, v)
  const l = limbs.slice(0, 3),
    r = limbs.slice(3, 6),
    lf = limbs.slice(6, 9),
    rf = limbs.slice(9)
  const pair = (x, y, r0) => {
    move(l, -x, y, -r0)
    move(r, x, y, r0)
  }
  const legs = (x, y, r0) => {
    move(lf, -x, y, -r0)
    move(rf, x, y, r0)
  }
  let roll = 0,
    lift = 0,
    dx = 0,
    flex = 0,
    sway = 0,
    footFollow = 0,
    footRise = 0,
    bodyLean = 0
  move(face, 0, -1.4 * awake * Math.sin(a * 2 + id), 0)
  switch (id) {
    case 0: {
      // Sol sweeps both hands through a sunrise, the left leading the right.
      const dip = hit(0.12, 0.82) + 0.65 * hit(3.61, 4.42)
      const up = hold(0.53, 1.6, 3.01, 3.94),
        after = hold(0.79, 1.86, 3.26, 4.12)
      const lead = up - after,
        glow = up * Math.sin(4 * a)
      move(l, -10 * up, -71 * up + 7 * dip + 6 * glow, -42 * up + 17 * glow)
      move(r, 13 * after, -67 * after + 11 * dip - 6 * glow, 42 * after - 17 * glow)
      move(face, 0, 5 * dip - 4 * up, 7 * up - 13 * lead)
      legs(10 * up, 0, 9 * up)
      roll = -10 * lead
      dx = -7 * lead
      sway = 36 * up + 11 * glow
      break
    }
    case 1: {
      // Kite catches wind, banks across the frame and glides down.
      const wind = hold(0.17, 0.94, 4.34, 5.36),
        bank = wind * Math.sin(1.6 * a - 0.56)
      const tail = wind * Math.sin(1.6 * a - 1.23)
      roll = 19 * bank - 6 * wind
      dx = 6 * tail
      lift = (-7 + 8 * Math.cos(a * 3)) * wind
      footFollow = 1
      footRise = lift
      move(face, 0, -3 * wind, -6 * bank)
      pair(12 * wind, -9 * wind, 22 * wind)
      move(l, 0, 12 * bank, -26 * tail)
      move(r, 0, -12 * bank, -26 * tail)
      move(lf, -6 * wind, 5 * tail, 23 * tail)
      move(rf, 8 * wind, -5 * tail, 26 * tail)
      flex = 15 * tail
      sway = -13 * bank
      break
    }
    case 2: {
      // Tide paddles, with quick kicks following the slower upper body.
      const swim = hold(0.1, 0.7, 4.79, 5.5),
        pull = swim * Math.sin(3 * a - 0.5)
      const kick = swim * Math.sin(6 * a - 0.75),
        curl = swim * Math.cos(a * 3 - 0.5)
      roll = -9 * swim + 9 * pull
      dx = 6 * curl
      lift = 5 * curl
      footRise = lift
      footFollow = 0.85
      move(face, 2 * pull, -3 * curl, -4 * curl)
      move(r, 7 * curl, -24 * swim - 26 * pull, 41 * curl)
      move(l, -15 * swim + 4 * curl, 10 * pull, 38 * pull)
      move(lf, -10 * swim, 8 * kick, -21 * kick)
      move(rf, 8 * swim, -8 * kick, 21 * kick)
      sway = 19 * curl
      flex = 7 * kick
      break
    }
    case 3: {
      // Ember winds up, jabs twice, then springs into a block.
      const jab = hit(0.48, 1.19) + hit(1.56, 2.25) + hit(3.3, 3.88)
      const cross = hit(1.0, 1.59) + hit(3.78, 4.56)
      const guard = hold(0.08, 0.49, 4.46, 5.09),
        duck = hit(2.18, 3.26)
      const push = jab - cross
      roll = 7 * push - 8 * duck
      dx = 10 * push - 6 * duck
      move(face, 0, 7 * duck, -9 * push - 5 * duck)
      move(l, -8 * cross, -25 * guard - 35 * cross + 13 * jab, -22 * guard - 40 * cross)
      move(r, 9 * jab, -18 * guard - 39 * jab + 9 * cross, 18 * guard + 50 * jab)
      legs(6 * guard + 5 * duck, 0, 6 * guard)
      bodyLean = 9 * duck
      flex = 16 * push
      break
    }
    case 4: {
      // Regent bows, then opens both arms in a measured flourish.
      const bow = hold(0.12, 0.92, 1.16, 1.99),
        open = hold(1.62, 2.57, 4.12, 5.16)
      const turn = hold(2.34, 2.84, 2.99, 3.5) - hold(3.1, 3.77, 3.98, 4.54)
      const settle = hit(1.89, 2.94)
      move(face, 0, 10 * bow - 5 * settle, 5 * turn)
      pair(8 * open, 27 * bow - 43 * open - 8 * settle, 28 * open - 15 * bow)
      move(l, 0, -15 * turn, 13 * turn)
      move(r, 0, 15 * turn, 13 * turn)
      bodyLean = 14 * bow
      roll = -5 * turn
      dx = -4 * turn
      legs(7 * open, 0, 6 * open)
      sway = 90 * open
      break
    }
    case 5: {
      // Clover folds into a bud, unfurls, and sways on tiptoe.
      const bud = hold(0.19, 0.67, 0.96, 1.54),
        grow = hold(1.18, 1.92, 4.49, 5.37)
      const leaf = grow * Math.sin(2.25 * a + 0.6),
        pop = hit(1.1, 2.37)
      roll = 8 * leaf
      dx = 8 * leaf
      lift = -8 * pop
      footRise = lift
      move(face, 0, 7 * bud - 5 * grow, 6 * leaf)
      pair(21 * grow, -51 * grow - 20 * pop, 23 * grow)
      move(l, 0, 23 * leaf, 25 * leaf)
      move(r, 0, -23 * leaf, 25 * leaf)
      legs(9 * bud - 6 * grow, 0, -12 * bud + 9 * grow)
      flex = -30 * bud + 24 * grow + 12 * pop
      sway = 11 * leaf
      break
    }
    case 6: {
      // Flurry slides from a planted heel into the opposite glide.
      const skate = hold(0.14, 0.72, 4.6, 5.37),
        slide = skate * Math.sin(2.4 * a - 0.6)
      const trail = skate * Math.sin(2.4 * a - 1.34)
      const left = Math.max(0, slide),
        right = Math.max(0, -slide)
      roll = -7 * trail
      dx = 8 * slide
      footFollow = 0.92
      move(face, 0, 3 * trail, -5 * slide)
      move(lf, -14 * left, -4 * left, 36 * left)
      move(rf, 14 * right, -4 * right, -36 * right)
      pair(18 * skate, 0, 7 * skate)
      move(l, 0, 12 * trail, 26 * trail)
      move(r, 0, -12 * trail, 26 * trail)
      flex = 14 * skate
      sway = -17 * slide
      break
    }
    case 7: {
      // Rally leans into two sprints, with both feet braking together.
      const run = hold(0.27, 0.83, 2.14, 2.71) + hold(2.88, 3.49, 4.23, 4.81)
      const skid = hit(2.29, 2.96) + hit(4.44, 5.25)
      const step = run * Math.sin(6 * a),
        pump = run * Math.cos(6 * a)
      roll = 9 * run - 14 * skid
      dx = 5 * run - 10 * skid
      lift = -6 * step * step
      footRise = lift
      footFollow = 0.45 * run
      move(face, 0, 4 * skid - 2 * run, 3 * pump - 7 * skid)
      move(l, -5 * run, -5 * run + 17 * step, 34 * pump)
      move(r, 5 * run, -7 * run - 15 * step, -34 * pump)
      move(lf, -11 * step, 5 * pump, 21 * step - 25 * skid)
      move(rf, 9 * step, -5 * pump, 24 * step - 28 * skid)
      flex = 16 * skid
      sway = -23 * run
      break
    }
    case 8: {
      // Luna slowly stretches, floats and curls back into rest.
      const float = hold(0.51, 1.54, 4.01, 5.3),
        stretch = hold(0.27, 1.33, 2.2, 3.33)
      const curl = hold(2.6, 3.62, 4.26, 5.36),
        drift = float * Math.sin(a * 2 - 0.6)
      roll = 13 * drift - 10 * curl
      dx = 6 * drift
      lift = -7 * float + 5 * drift
      footFollow = 1
      footRise = lift
      move(face, 0, 5 * curl - 3 * stretch, -2 * stretch + 12 * curl)
      move(l, -13 * stretch, -68 * stretch, -52 * stretch + 22 * curl)
      move(r, 9 * stretch, -63 * stretch + 33 * curl, 30 * stretch - 55 * curl)
      legs(11 * stretch, -3 * curl, 20 * stretch - 9 * curl)
      sway = 23 * drift + 15 * curl
      bodyLean = 9 * curl
      break
    }
  }
  // Six face blocks, three split between the crest and torso, two hands and two feet.
  const pitch = 37.5
  for (let i = 0; i < 6; i++) b.push([((i % 3) - 1) * pitch, i < 3 ? -pitch / 2 : pitch / 2, 0, 1])
  mount.forEach(([x, y, angle], j) => {
    const sign = j === 0 ? -1 : 1
    b.push([x, y, angle + sign * flex + sway, 1])
  })
  for (const v of b) {
    rotate(v, 0, 0, face[2])
    move(v, face[0], face[1])
  }
  const waistX = x * 0.43,
    waistY = face[1] + (single ? 60 : 59)
  if (single) b.push([waistX - 19.6, waistY, 0, 1], [waistX + 19.6, waistY, 0, 1])
  else b.push([waistX, waistY, -z * 0.52, 1])
  for (const [j, v] of [l, r].entries()) {
    const k = j * 2 - 1,
      top = face[1] + 54 + face[2] * k * 0.86
    const offset = ramp(v[1], top - 5, top + 13)
    const reach = mix(82.5 + Math.abs(face[2]) * 0.32, single ? 66 : 62, offset)
    v[0] = k * softMax(k * v[0], reach + k * face[0] * (1 - offset))
    if (lateral && mount[j][1] > -40) v[1] = softMax(v[1], b[6 + j][1] + 48)
    v[1] += 7 * ramp(v[1], top - 14, top - 3) * (1 - ramp(v[1], top + 1, top + 16))
    b.push([...v, 1])
  }
  for (const [j, v] of [lf, rf].entries()) {
    const k = j * 2 - 1
    v[0] = k * softMax(k * v[0], 23.5)
    v[1] = softMax(v[1], waistY + 42 - Math.max(0, Math.abs(v[0]) - (single ? 42 : 27)) * 0.28)
    // Let a low arm swing out around a high step, even with mixed stances.
    const hand = b[9 + j]
    const separation = 46 * (1 - ramp(Math.abs(v[1] - hand[1]), 27, 52))
    hand[0] += k * Math.max(0, separation - k * (hand[0] - v[0]))
    b.push([...v, 1])
  }
  for (let j = 0; j < b.length; j++) {
    const v = b[j]
    if (j < 11) {
      rotate(v, 0, 0, roll)
      move(v, dx, lift)
    } else {
      rotate(v, 0, 0, roll * footFollow)
      move(v, dx * footFollow, footRise)
    }
  }
  const depth = []
  const travel = ramp(p, 0.414, 0.932)
  const arc = Math.sin(Math.PI * travel)
  for (let i = 0; i < 13; i++) {
    const v = b[i],
      [sx, sy] = grid[order[i]]
    const polish = ramp(
      p,
      0.06 + ((sx - 0.3 * sy + 84) / 168) * 0.31,
      0.26 + ((sx - 0.3 * sy + 84) / 168) * 0.31,
    )
    const inset = polish * (1 - travel)
    const sign = Math.sign(sx) || (i % 2 ? 1 : -1)
    const spin = arc * sign * (0.44 + 0.105 * (i % 3)),
      land = (i < 6 ? 0.025 : i === 8 || (single && i === 7) ? 0.055 : 0.14) * travel
    const headDip = i < 6 ? bodyLean * deg * travel : 0
    const tilt = i >= 9 && i <= 10 ? 0.08 * Math.sin(2 * a + Math.PI * i) * awake * travel : 0
    depth.push([
      polish,
      0,
      -0.18 * inset + spin + land * sign + 0.04 * land * beat + tilt,
      0.172 * inset - 0.31 * arc + land * 0.76 + headDip,
    ])
    const flight = 1 + 0.083 * inset + 0.235 * arc
    v[0] = mix(sx, v[0], travel) * flight
    v[1] = mix(sy, v[1], travel) * flight - (7 + ((i % 3) - 1) * 2) * arc - 2 * inset
    if (!single) {
      if ((i === 0 && order[0] === 3) || (i === 2 && order[2] === 7)) {
        v[1] -= 10 * arc
        v[0] += sign * 3.8 * arc
      }
      if (i === 3 || i === 5) v[1] += 4 * arc
      if (i === 6 || i === 7) {
        if (order[i] === 3 || order[i] === 7) {
          v[0] += sign * 11 * arc
          v[1] += 3.5 * arc
        } else v[1] -= 5 * arc
      }
    }
    if (single && i >= 11) {
      v[0] += sign * 8 * arc
      v[1] += 2.5 * arc
    }
    v[2] = v[2] * travel + arc * sign * (7 + 2 * (i % 3))
    v[3] = 1 - 0.068 * inset - 0.263 * arc
  }
  spaceBlocks(b, depth, 2 + 1.25 * ramp(p, 0.16, 0.56))
  return { blocks: b, depth }
}

// Use the 3D projection of each rounded cube to leave a visible seam,
// including during turns when a corner would otherwise pass over its neighbor.
function spaceBlocks(b, depth, gap) {
  const limits = b.map(() => 1)
  const boxes = b.map((v, i) => {
    const [d, , ax, ay] = depth[i]
    const rad = 2.66 + 0.94 * d
    const core = 17 - rad,
      half = 2.7 + 10.8 * d - rad
    const ca = Math.cos(ax),
      sa = Math.abs(Math.sin(ax)),
      cb = Math.cos(ay),
      sb = Math.abs(Math.sin(ay))
    const width = Math.max(17, rad + core * ca + half * sa)
    const height = Math.max(17, rad + core * (cb + sa * sb) + half * ca * sb)
    return [Math.cos(v[2] * deg), Math.sin(v[2] * deg), width * v[3], height * v[3]]
  })
  for (let i = 0; i < b.length; i++)
    for (let j = i + 1; j < b.length; j++) {
      const dx = b[j][0] - b[i][0],
        dy = b[j][1] - b[i][1]
      if (Math.max(Math.abs(dx), Math.abs(dy)) > 68) continue
      const [a, c, u, v] = boxes[i],
        [f, g, w, h] = boxes[j]
      const cos = Math.abs(a * f + c * g),
        sin = Math.abs(a * g - c * f)
      const limit = Math.max(
        (Math.abs(a * dx + c * dy) - gap) / (u + cos * w + sin * h),
        (Math.abs(a * dy - c * dx) - gap) / (v + sin * w + cos * h),
        (Math.abs(f * dx + g * dy) - gap) / (w + cos * u + sin * v),
        (Math.abs(f * dy - g * dx) - gap) / (h + sin * u + cos * v),
      )
      limits[i] = Math.min(limits[i], limit)
      limits[j] = Math.min(limits[j], limit)
    }
  b.forEach((v, i) => (v[3] *= limits[i]))
}
