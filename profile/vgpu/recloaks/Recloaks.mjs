/**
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
// src/cast.mjs
var paint = [
  ["Sol", "ffdc50", "ffbd25", "ff5420", "ffcf37", "ff7121", "ac3640"],
  ["Kite", "ff5799", "84227b", "52dfd2", "fa498d", "ab54ce", "542256"],
  ["Tide", "2cdecf", "126ad7", "ff7064", "21bfdc", "40eade", "1973cf"],
  ["Ember", "ff4b28", "ce2032", "651e3e", "ff7841", "9a1539", "501934"],
  ["Regent", "4b515f", "363b49", "ffc754", "747988", "ffbf39", "d49730"],
  ["Clover", "13865f", "096849", "93de48", "48cb85", "22a262", "174c39"],
  ["Flurry", "eefaff", "c6e6ff", "507aff", "9fb5ff", "737aff", "2554c7"],
  ["Rally", "252a34", "f2ecda", "f22a39", "333844", "e51d36", "272c34"],
  ["Luna", "6760ce", "42388d", "ffe49a", "8e79e9", "b99aff", "6351bf"]
];
var names = paint.map((v) => v[0]);
var lineup = names.map((_, i) => i);
var stance = [
  [-2, -23, -6, -73, 25, -25, 71, 15, 23, -27, 81, 4, 27, 81, -4],
  [5, -23, 10, -70, 37, 28, 68, 40, -12, -37, 71, 21, 23, 78, 10],
  [-4, -23, -7, -68, 36, -14, 80, -4, -28, -28, 78, -8, 33, 72, 12],
  [5, -25, 5, -74, 23, 36, 70, 11, -25, -40, 74, -10, 27, 78, 3],
  [0, -23, 0, -78, 10, -10, 78, 10, 10, -27, 81, -3, 27, 81, 3],
  [-3, -22, -4, -62, 34, -30, 69, 26, 33, -32, 77, 7, 32, 77, -7],
  [0, -26, 2, -66, 36, 14, 64, 35, -15, -31, 78, -7, 32, 78, 7],
  [6, -20, 9, -77, 14, 15, 70, 32, -34, -43, 69, 22, 25, 80, 4],
  [-3, -24, -9, -68, 36, 24, 73, 11, 38, -26, 81, -6, 28, 79, 9]
];
var ears = [
  [[-21, -63, -23]],
  [
    [-78, -23, -32],
    [78, -23, 32]
  ],
  [
    [-79, -3, -12],
    [31, -63, 19]
  ],
  [
    [-52, -61, -28],
    [48, -63, 18]
  ],
  [[0, -66, 45]],
  [
    [-26, -64, -31],
    [26, -64, 31]
  ],
  [
    [-78, 1, 4],
    [78, 1, -4]
  ],
  [
    [-79, -38, -23],
    [79, -38, 23]
  ],
  [[23, -63, 20]]
];

// src/grid.mjs
var grid = [
  [-72, -36],
  [0, -36],
  [72, -36],
  [-72, 0],
  [-36, 0],
  [0, 0],
  [36, 0],
  [72, 0],
  [-72, 36],
  [-36, 36],
  [0, 36],
  [36, 36],
  [72, 36]
];

// src/sigils.mjs
var fill = (d, c = "#fffff3") => '<path fill="' + c + '" d="' + d + '"/>';
var stroke = (d, c = "#fffdf3", w = 2.7) => '<path fill="none" stroke="' + c + '" stroke-linejoin="round" stroke-linecap="round" stroke-width="' + w + '" d="' + d + '"/>';
var marks = {
  sunrise: fill("M-10 2A10 10 0 0 1 10 2ZM-10 4H10V6H-10ZM-7 8H7V10H-7Z", "#91302a"),
  rays: stroke(
    "M0-10V-5M7-7L4-4M10 0H5M7 7L4 4M0 10V5M-7 7L-4 4M-10 0H-5M-7-7L-4-4",
    "#fff0a1",
    2.4
  ),
  plane: fill("M-12-1L11-10L5 11L-2 5L7-6L-5 3Z") + fill("M-4 4L-4 10L0 7Z", "#6fffe8"),
  slip: stroke("M-10 0L0-7M-8 7L9-5M1 9L9 3", "#a4fff8", 2.6),
  wave: fill("M-12 6C-3 6-5-10 6-9Q11-9 12-3C5-7 2 8 12 5C6 11-5 10-12 6Z", "#cafffa") + fill("M-11 4Q-9-6 0-9Q-6-5-6 1Z", "#55ede8"),
  prongs: stroke("M0 10V-9M-8-7L-6 1L0 4L6 1L8-7", "#0059b2", 2.9),
  flame: fill(
    "M-3 11C-14 6-7-5-6-5Q-6 0-4-1Q1-6-2-12Q6-9 6-2L9-4Q13 8 3 11Q6 7 1 2Q-4 5-3 11Z",
    "#ffe5a9"
  ),
  cinders: fill("M-10 5L-6-6L-4 2L-7 9ZM-2 1L4-11L4-1L0 7ZM5 6L11-2L10 5L7 10Z", "#ff9751"),
  crown: grid.map(
    ([x, y]) => '<rect x="' + (x * 0.131 - 2.02) + '" y="' + (y * 0.131 - 2.02) + '" width="4.04" height="4.04" rx=".42" fill="#ffd364"/>'
  ).join(""),
  jewel: fill("M-11-3L-6-8H6L11-3L0 10ZM-5-2L0 4L5-2Z", "#59412d"),
  clover: [0, 90, 180, 270].map(
    (a) => '<g transform="rotate(' + a + ')">' + fill("M0-1C-10-8-4-14 0-10C4-14 10-8 0-1Z", "#ceff83") + "</g>"
  ).join(""),
  sprig: fill("M-1 10V3Q-10 3-10-6Q-1-6 0 1Q1-9 10-10Q10 0 2 2V10Z", "#d4ff97"),
  ice: [0, 60, 120, 180, 240, 300].map(
    (a) => '<g transform="rotate(' + a + ')">' + stroke("M0 0V-11M-3-9L0-6L3-9", "#2444ad", 2.1) + "</g>"
  ).join(""),
  crystal: stroke("M0-10L7 0L0 10L-7 0ZM0-10V10", "#deffff", 2.3),
  racing: Array.from(
    { length: 12 },
    (_, n) => n % 2 === Math.floor(n / 4) % 2 ? '<rect x="' + (n % 4 * 5 - 10) + '" y="' + (Math.floor(n / 4) * 5 - 7.5) + '" width="5.05" height="5.05" fill="#1b2532"/>' : ""
  ).join(""),
  turbo: fill("M-11-8H-6L0 0L-6 8H-11L-5 0ZM-2-8H3L10 0L3 8H-2L4 0Z"),
  moon: fill("M6-10A11 11 0 1 0 10 5C0 9-5-6 6-10Z", "#ffedac"),
  star: fill("M0-11L3-3L11-2L5 3L7 10L0 6L-7 10L-5 3L-11-2L-3-3Z", "#522e96")
};
var placement = [
  { 4: "sunrise", 9: "rays" },
  { 4: "plane", 10: "slip" },
  { 4: "wave", 10: "prongs" },
  { 4: "flame", 9: "cinders" },
  { 4: "crown", 9: "jewel", 10: "jewel" },
  { 4: "clover", 10: "sprig" },
  { 4: "ice", 9: "crystal" },
  { 4: "racing", 9: "turbo" },
  { 4: "moon", 10: "star" }
];
var icons = Object.keys(marks);
var sigil = (id, j) => icons.indexOf(placement[id][j]) + 1;
var svg = icons.map(
  (key) => '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="-17 -17 34 34">' + marks[key] + "</svg>"
);

// src/motion.mjs
var TAU = Math.PI * 2;
var deg = TAU / 360;
var clamp = (x) => Math.max(0, Math.min(1, x));
var mix = (a, b, t) => a + (b - a) * t;
var ramp = (t, a, b) => {
  const s = clamp((t - a) / (b - a));
  return s * s * (3 - 2 * s);
};
var pulse = (t, a, b) => Math.sin(Math.PI * clamp((t - a) / (b - a))) ** 2;
function rotate(v, x, y, d) {
  const s = Math.sin(d * deg), c = Math.cos(d * deg), u = v[0] - x, w = v[1] - y;
  v[0] = x + c * u - s * w;
  v[1] = y + s * u + c * w;
  v[2] += d;
}
function move(v, x, y, r = 0) {
  v[0] += x;
  v[1] += y;
  v[2] += r;
}
var offsetEar = [0, 1, 7, 4, 5, 6, 3, 2, 10, 8, 12, 9, 11];
var upper = [3, 1, 7, 4, 5, 6, 0, 2, 10, 8, 12, 9, 11];
var side = [0, 1, 2, 4, 5, 6, 3, 7, 10, 8, 12, 9, 11];
var crest = [0, 5, 2, 4, 10, 6, 1, 9, 11, 3, 7, 8, 12];
var softMax = (a, b) => 0.5 * (a + b + Math.hypot(a - b, 2.2));
function sample(id, p, t) {
  const mount = ears[id], [x, y, z, ...limbs] = stance[id];
  const face = [x, y, z, 1], b = [];
  const single = mount.length === 1, lateral = mount[0][1] > -40;
  const order = single ? crest : id === 2 ? offsetEar : lateral ? side : upper;
  const a = t * TAU / 5.6;
  const awake = ramp(t, 0, 0.24) * (1 - ramp(t, 5.12, 5.6));
  const beat = Math.sin(a * 3);
  const hold = (u, v, x2, y2) => ramp(t, u, v) * (1 - ramp(t, x2, y2));
  const hit = (u, v) => pulse(t, u, v);
  const l = limbs.slice(0, 3), r = limbs.slice(3, 6), lf = limbs.slice(6, 9), rf = limbs.slice(9);
  const pair = (x2, y2, r0) => {
    move(l, -x2, y2, -r0);
    move(r, x2, y2, r0);
  };
  const legs = (x2, y2, r0) => {
    move(lf, -x2, y2, -r0);
    move(rf, x2, y2, r0);
  };
  let roll = 0, lift = 0, dx = 0, flex = 0, sway = 0, footFollow = 0, footRise = 0, bodyLean = 0;
  move(face, 0, -1.4 * awake * Math.sin(a * 2 + id), 0);
  switch (id) {
    case 0: {
      const dip = hit(0.12, 0.82) + 0.65 * hit(3.61, 4.42);
      const up = hold(0.53, 1.6, 3.01, 3.94), after = hold(0.79, 1.86, 3.26, 4.12);
      const lead = up - after, glow = up * Math.sin(4 * a);
      move(l, -10 * up, -71 * up + 7 * dip + 6 * glow, -42 * up + 17 * glow);
      move(r, 13 * after, -67 * after + 11 * dip - 6 * glow, 42 * after - 17 * glow);
      move(face, 0, 5 * dip - 4 * up, 7 * up - 13 * lead);
      legs(10 * up, 0, 9 * up);
      roll = -10 * lead;
      dx = -7 * lead;
      sway = 36 * up + 11 * glow;
      break;
    }
    case 1: {
      const wind = hold(0.17, 0.94, 4.34, 5.36), bank = wind * Math.sin(1.6 * a - 0.56);
      const tail = wind * Math.sin(1.6 * a - 1.23);
      roll = 19 * bank - 6 * wind;
      dx = 6 * tail;
      lift = (-7 + 8 * Math.cos(a * 3)) * wind;
      footFollow = 1;
      footRise = lift;
      move(face, 0, -3 * wind, -6 * bank);
      pair(12 * wind, -9 * wind, 22 * wind);
      move(l, 0, 12 * bank, -26 * tail);
      move(r, 0, -12 * bank, -26 * tail);
      move(lf, -6 * wind, 5 * tail, 23 * tail);
      move(rf, 8 * wind, -5 * tail, 26 * tail);
      flex = 15 * tail;
      sway = -13 * bank;
      break;
    }
    case 2: {
      const swim = hold(0.1, 0.7, 4.79, 5.5), pull = swim * Math.sin(3 * a - 0.5);
      const kick = swim * Math.sin(6 * a - 0.75), curl = swim * Math.cos(a * 3 - 0.5);
      roll = -9 * swim + 9 * pull;
      dx = 6 * curl;
      lift = 5 * curl;
      footRise = lift;
      footFollow = 0.85;
      move(face, 2 * pull, -3 * curl, -4 * curl);
      move(r, 7 * curl, -24 * swim - 26 * pull, 41 * curl);
      move(l, -15 * swim + 4 * curl, 10 * pull, 38 * pull);
      move(lf, -10 * swim, 8 * kick, -21 * kick);
      move(rf, 8 * swim, -8 * kick, 21 * kick);
      sway = 19 * curl;
      flex = 7 * kick;
      break;
    }
    case 3: {
      const jab = hit(0.48, 1.19) + hit(1.56, 2.25) + hit(3.3, 3.88);
      const cross = hit(1, 1.59) + hit(3.78, 4.56);
      const guard = hold(0.08, 0.49, 4.46, 5.09), duck = hit(2.18, 3.26);
      const push = jab - cross;
      roll = 7 * push - 8 * duck;
      dx = 10 * push - 6 * duck;
      move(face, 0, 7 * duck, -9 * push - 5 * duck);
      move(l, -8 * cross, -25 * guard - 35 * cross + 13 * jab, -22 * guard - 40 * cross);
      move(r, 9 * jab, -18 * guard - 39 * jab + 9 * cross, 18 * guard + 50 * jab);
      legs(6 * guard + 5 * duck, 0, 6 * guard);
      bodyLean = 9 * duck;
      flex = 16 * push;
      break;
    }
    case 4: {
      const bow = hold(0.12, 0.92, 1.16, 1.99), open = hold(1.62, 2.57, 4.12, 5.16);
      const turn = hold(2.34, 2.84, 2.99, 3.5) - hold(3.1, 3.77, 3.98, 4.54);
      const settle = hit(1.89, 2.94);
      move(face, 0, 10 * bow - 5 * settle, 5 * turn);
      pair(8 * open, 27 * bow - 43 * open - 8 * settle, 28 * open - 15 * bow);
      move(l, 0, -15 * turn, 13 * turn);
      move(r, 0, 15 * turn, 13 * turn);
      bodyLean = 14 * bow;
      roll = -5 * turn;
      dx = -4 * turn;
      legs(7 * open, 0, 6 * open);
      sway = 90 * open;
      break;
    }
    case 5: {
      const bud = hold(0.19, 0.67, 0.96, 1.54), grow = hold(1.18, 1.92, 4.49, 5.37);
      const leaf = grow * Math.sin(2.25 * a + 0.6), pop = hit(1.1, 2.37);
      roll = 8 * leaf;
      dx = 8 * leaf;
      lift = -8 * pop;
      footRise = lift;
      move(face, 0, 7 * bud - 5 * grow, 6 * leaf);
      pair(21 * grow, -51 * grow - 20 * pop, 23 * grow);
      move(l, 0, 23 * leaf, 25 * leaf);
      move(r, 0, -23 * leaf, 25 * leaf);
      legs(9 * bud - 6 * grow, 0, -12 * bud + 9 * grow);
      flex = -30 * bud + 24 * grow + 12 * pop;
      sway = 11 * leaf;
      break;
    }
    case 6: {
      const skate = hold(0.14, 0.72, 4.6, 5.37), slide = skate * Math.sin(2.4 * a - 0.6);
      const trail = skate * Math.sin(2.4 * a - 1.34);
      const left = Math.max(0, slide), right = Math.max(0, -slide);
      roll = -7 * trail;
      dx = 8 * slide;
      footFollow = 0.92;
      move(face, 0, 3 * trail, -5 * slide);
      move(lf, -14 * left, -4 * left, 36 * left);
      move(rf, 14 * right, -4 * right, -36 * right);
      pair(18 * skate, 0, 7 * skate);
      move(l, 0, 12 * trail, 26 * trail);
      move(r, 0, -12 * trail, 26 * trail);
      flex = 14 * skate;
      sway = -17 * slide;
      break;
    }
    case 7: {
      const run = hold(0.27, 0.83, 2.14, 2.71) + hold(2.88, 3.49, 4.23, 4.81);
      const skid = hit(2.29, 2.96) + hit(4.44, 5.25);
      const step = run * Math.sin(6 * a), pump = run * Math.cos(6 * a);
      roll = 9 * run - 14 * skid;
      dx = 5 * run - 10 * skid;
      lift = -6 * step * step;
      footRise = lift;
      footFollow = 0.45 * run;
      move(face, 0, 4 * skid - 2 * run, 3 * pump - 7 * skid);
      move(l, -5 * run, -5 * run + 17 * step, 34 * pump);
      move(r, 5 * run, -7 * run - 15 * step, -34 * pump);
      move(lf, -11 * step, 5 * pump, 21 * step - 25 * skid);
      move(rf, 9 * step, -5 * pump, 24 * step - 28 * skid);
      flex = 16 * skid;
      sway = -23 * run;
      break;
    }
    case 8: {
      const float = hold(0.51, 1.54, 4.01, 5.3), stretch = hold(0.27, 1.33, 2.2, 3.33);
      const curl = hold(2.6, 3.62, 4.26, 5.36), drift = float * Math.sin(a * 2 - 0.6);
      roll = 13 * drift - 10 * curl;
      dx = 6 * drift;
      lift = -7 * float + 5 * drift;
      footFollow = 1;
      footRise = lift;
      move(face, 0, 5 * curl - 3 * stretch, -2 * stretch + 12 * curl);
      move(l, -13 * stretch, -68 * stretch, -52 * stretch + 22 * curl);
      move(r, 9 * stretch, -63 * stretch + 33 * curl, 30 * stretch - 55 * curl);
      legs(11 * stretch, -3 * curl, 20 * stretch - 9 * curl);
      sway = 23 * drift + 15 * curl;
      bodyLean = 9 * curl;
      break;
    }
  }
  const pitch = 37.5;
  for (let i = 0; i < 6; i++) b.push([(i % 3 - 1) * pitch, i < 3 ? -pitch / 2 : pitch / 2, 0, 1]);
  mount.forEach(([x2, y2, angle], j) => {
    const sign = j === 0 ? -1 : 1;
    b.push([x2, y2, angle + sign * flex + sway, 1]);
  });
  for (const v of b) {
    rotate(v, 0, 0, face[2]);
    move(v, face[0], face[1]);
  }
  const waistX = x * 0.43, waistY = face[1] + (single ? 60 : 59);
  if (single) b.push([waistX - 19.6, waistY, 0, 1], [waistX + 19.6, waistY, 0, 1]);
  else b.push([waistX, waistY, -z * 0.52, 1]);
  for (const [j, v] of [l, r].entries()) {
    const k = j * 2 - 1, top = face[1] + 54 + face[2] * k * 0.86;
    const offset = ramp(v[1], top - 5, top + 13);
    const reach = mix(82.5 + Math.abs(face[2]) * 0.32, single ? 66 : 62, offset);
    v[0] = k * softMax(k * v[0], reach + k * face[0] * (1 - offset));
    if (lateral && mount[j][1] > -40) v[1] = softMax(v[1], b[6 + j][1] + 48);
    v[1] += 7 * ramp(v[1], top - 14, top - 3) * (1 - ramp(v[1], top + 1, top + 16));
    b.push([...v, 1]);
  }
  for (const [j, v] of [lf, rf].entries()) {
    const k = j * 2 - 1;
    v[0] = k * softMax(k * v[0], 23.5);
    v[1] = softMax(v[1], waistY + 42 - Math.max(0, Math.abs(v[0]) - (single ? 42 : 27)) * 0.28);
    const hand = b[9 + j];
    const separation = 46 * (1 - ramp(Math.abs(v[1] - hand[1]), 27, 52));
    hand[0] += k * Math.max(0, separation - k * (hand[0] - v[0]));
    b.push([...v, 1]);
  }
  for (let j = 0; j < b.length; j++) {
    const v = b[j];
    if (j < 11) {
      rotate(v, 0, 0, roll);
      move(v, dx, lift);
    } else {
      rotate(v, 0, 0, roll * footFollow);
      move(v, dx * footFollow, footRise);
    }
  }
  const depth = [];
  const travel = ramp(p, 0.414, 0.932);
  const arc = Math.sin(Math.PI * travel);
  for (let i = 0; i < 13; i++) {
    const v = b[i], [sx, sy] = grid[order[i]];
    const polish = ramp(
      p,
      0.06 + (sx - 0.3 * sy + 84) / 168 * 0.31,
      0.26 + (sx - 0.3 * sy + 84) / 168 * 0.31
    );
    const inset = polish * (1 - travel);
    const sign = Math.sign(sx) || (i % 2 ? 1 : -1);
    const spin = arc * sign * (0.44 + 0.105 * (i % 3)), land = (i < 6 ? 0.025 : i === 8 || single && i === 7 ? 0.055 : 0.14) * travel;
    const headDip = i < 6 ? bodyLean * deg * travel : 0;
    const tilt = i >= 9 && i <= 10 ? 0.08 * Math.sin(2 * a + Math.PI * i) * awake * travel : 0;
    depth.push([
      polish,
      0,
      -0.18 * inset + spin + land * sign + 0.04 * land * beat + tilt,
      0.172 * inset - 0.31 * arc + land * 0.76 + headDip
    ]);
    const flight = 1 + 0.083 * inset + 0.235 * arc;
    v[0] = mix(sx, v[0], travel) * flight;
    v[1] = mix(sy, v[1], travel) * flight - (7 + (i % 3 - 1) * 2) * arc - 2 * inset;
    if (!single) {
      if (i === 0 && order[0] === 3 || i === 2 && order[2] === 7) {
        v[1] -= 10 * arc;
        v[0] += sign * 3.8 * arc;
      }
      if (i === 3 || i === 5) v[1] += 4 * arc;
      if (i === 6 || i === 7) {
        if (order[i] === 3 || order[i] === 7) {
          v[0] += sign * 11 * arc;
          v[1] += 3.5 * arc;
        } else v[1] -= 5 * arc;
      }
    }
    if (single && i >= 11) {
      v[0] += sign * 8 * arc;
      v[1] += 2.5 * arc;
    }
    v[2] = v[2] * travel + arc * sign * (7 + 2 * (i % 3));
    v[3] = 1 - 0.068 * inset - 0.263 * arc;
  }
  spaceBlocks(b, depth, 2 + 1.25 * ramp(p, 0.16, 0.56));
  return { blocks: b, depth };
}
function spaceBlocks(b, depth, gap) {
  const limits = b.map(() => 1);
  const boxes = b.map((v, i) => {
    const [d, , ax, ay] = depth[i];
    const rad = 2.66 + 0.94 * d;
    const core = 17 - rad, half = 2.7 + 10.8 * d - rad;
    const ca = Math.cos(ax), sa = Math.abs(Math.sin(ax)), cb = Math.cos(ay), sb = Math.abs(Math.sin(ay));
    const width = Math.max(17, rad + core * ca + half * sa);
    const height = Math.max(17, rad + core * (cb + sa * sb) + half * ca * sb);
    return [Math.cos(v[2] * deg), Math.sin(v[2] * deg), width * v[3], height * v[3]];
  });
  for (let i = 0; i < b.length; i++)
    for (let j = i + 1; j < b.length; j++) {
      const dx = b[j][0] - b[i][0], dy = b[j][1] - b[i][1];
      if (Math.max(Math.abs(dx), Math.abs(dy)) > 68) continue;
      const [a, c, u, v] = boxes[i], [f, g, w, h] = boxes[j];
      const cos = Math.abs(a * f + c * g), sin = Math.abs(a * g - c * f);
      const limit = Math.max(
        (Math.abs(a * dx + c * dy) - gap) / (u + cos * w + sin * h),
        (Math.abs(a * dy - c * dx) - gap) / (v + sin * w + cos * h),
        (Math.abs(f * dx + g * dy) - gap) / (w + cos * u + sin * v),
        (Math.abs(f * dy - g * dx) - gap) / (h + sin * u + cos * v)
      );
      limits[i] = Math.min(limits[i], limit);
      limits[j] = Math.min(limits[j], limit);
    }
  b.forEach((v, i) => v[3] *= limits[i]);
}

// src/recloaks.mjs
var rgb = (s) => s.match(/../g).map((s2) => parseInt(s2, 16) / 255);
var colors = paint.map((p) => p.slice(1).map(rgb));
var seconds = 2.35;
var active = 5.6;
var stride = 40 * 4;
function orientation(x, y, z) {
  const [a, b, c] = [x, y, z].map((v) => Math.cos(v / 2)), [i, j, k] = [x, y, z].map((v) => Math.sin(v / 2));
  return [
    c * i * b - k * a * j,
    c * a * j + k * i * b,
    k * a * b + c * i * j,
    c * a * b - k * i * j
  ];
}
function recloak(name, time, options = {}) {
  const id = names.indexOf(name);
  if (id < 0) throw RangeError("Choose one of " + names.join(", "));
  const {
    wakeAt = 0,
    duration = seconds,
    sleepAt = wakeAt + duration + active,
    ink = "white"
  } = options;
  const auto = Math.min((time - wakeAt) / duration, 1 - (time - sleepAt) / duration);
  const power = Math.max(0, Math.min(1, options.power ?? auto));
  const phase = Math.max(0, options.actionTime ?? Math.min(time, sleepAt) - wakeAt - duration);
  const t = phase % active;
  const [shell, lower, trim, chest, glove, feet] = colors[id];
  const { blocks, depth } = sample(id, power, t);
  const single = ears[id].length === 1;
  const room = 246 + 25 * ramp(power, 0.37, 0.62);
  let extent = 0;
  const parts = blocks.map(([x, y, angle, k], j) => {
    const paintColor = j < 3 ? shell : j < 6 ? lower : j === 6 || !single && j === 7 ? trim : j < 9 ? chest : j < 11 ? glove : feet;
    const index = sigil(id, j);
    const start = j === 4 ? 0.505 : 0.56;
    const [polish, , yaw, pitch] = depth[j];
    const base = ink === "black" ? 0 : 1;
    const color = paintColor.map((v) => base + (v - base) * polish);
    const opacity = index ? ramp(power, start, start + 0.16) : 0;
    const roll = angle * Math.PI / 180;
    const span = Math.abs(Math.cos(roll)) + Math.abs(Math.sin(roll));
    extent = Math.max(extent, Math.max(Math.abs(x), Math.abs(y)) + k * (18.9 * span + 1.1));
    const z = ramp(power, 0.415, 0.93) * (j === 9 || j === 10 ? 0.23 : j === 6 || !single && j === 7 ? -0.09 : 0);
    return {
      id: j,
      position: [x / 34, -y / 34, z],
      quaternion: orientation(-pitch, yaw, -roll),
      scale: [k, k, k * (5.4 + 21.6 * polish) / 34],
      radius: k * (2.667 + 1.833 * polish) / 34,
      color,
      paintColor,
      polish,
      sigil: icons[index - 1] ?? null,
      svg: svg[index - 1] ?? null,
      opacity,
      angles: [roll, yaw, pitch],
      index
    };
  });
  const size = room + Math.log1p(Math.exp((extent * 2 + 8 - room) / 5)) * 5 * ramp(power, 0.39, 0.58);
  return {
    name,
    power,
    ink,
    blocks: parts,
    size,
    beamStrength: ramp(power, 0.01, 0.068) * (1 - ramp(power, 0.394, 0.48)),
    beamX: (-133 + 560 * power) / 34
  };
}
function writePose(buffer, offset, pose, side2) {
  const { size, power, ink, blocks } = pose;
  buffer.set([size, size / side2, power, ink === "black" ? 1 : 0], offset);
  for (const b of blocks) {
    const [x, y] = b.position, [roll, yaw, pitch] = b.angles;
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
        pitch
      ],
      offset + 4 + 12 * b.id
    );
  }
}
function painter(api, gpu, dest, shader2, bytes, dim) {
  const atlas = api.storage(gpu, bytes.byteLength, "read");
  atlas.write(bytes);
  const buffer = new Float32Array(stride * dim * dim);
  const poses = api.storage(gpu, buffer.byteLength, "read");
  const pass = api.effect(gpu, shader2, { set: { poses, atlas } });
  function update(frames) {
    frames.forEach((frame, i) => writePose(buffer, i * stride, frame, dest.size[0] / dim));
    poses.write(buffer);
  }
  return {
    pass,
    update,
    compile: () => pass.compile(dest),
    draw(frames) {
      update(frames);
      api.frame(gpu, (f) => f.pass(dest, pass));
    }
  };
}

// <stdin>
async function createRecloakLayer(api, gpu, target) {
  const stream = new Blob([Uint8Array.from(atob(art), (ch) => ch.charCodeAt(0))]).stream();
  const bytes = new Uint8Array(await new Response(stream.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
  const layer = painter(api, gpu, target, shader, bytes, 1);
  await layer.compile();
  return { pass: layer.pass, update: (pose) => layer.update([pose]), draw: (pose) => layer.draw([pose]) };
}
export {
  createRecloakLayer,
  names,
  recloak
};

// Prepared VGPU effect and compressed sigil atlas.
const shader={"version":2,"wgsl":"@group(0) @binding(0) var<storage,read> poses: array<vec4f>;\n@group(0) @binding(1) var<storage,read> atlas: array<u32>;\nconst white=vec3f(1);\nfn local(p:vec2f,v:vec4f)->vec2f{\n  let q=p-v.xy;\n  let c=cos(v.z);let s=sin(v.z);\n  return vec2f(c*q.x+s*q.y,c*q.y-s*q.x)/v.w;\n}\nfn box(p:vec2f,b:vec2f,r:f32)->f32{\n  let d=abs(p)-b+r;\n  return length(max(d,vec2f(0)))+min(0.,max(d.x,d.y))-r;\n}\nfn blend(bottom:vec4f,top:vec4f)->vec4f{\n  let a=top.a+bottom.a*(1.-top.a);\n  return vec4f((bottom.rgb*bottom.a*(1.-top.a)+top.rgb*top.a)/max(a,.0001),a);\n}\nfn sigil(id:f32,uv:vec2f)->vec4f{\n let at=clamp((uv+.5)*256.-.5,vec2f(0.),vec2f(254.999));\n let p=vec2u(at);\n let i=(u32(id)-1u)*65536u+p.y*256u+p.x;\n let xy=fract(at);\n let a=mix(unpack4x8unorm(atlas[i]),unpack4x8unorm(atlas[i+1u]),xy.x);\n let b=mix(unpack4x8unorm(atlas[i+256u]),unpack4x8unorm(atlas[i+257u]),xy.x);\n return mix(a,b,xy.y);\n}\nfn tile(p:vec2f,col:vec3f,px:f32)->vec4f{\n let r=5.8;\n let d=box(p,vec2f(17.3),r);\n if(d>px){return vec4f(0);}\n let alpha=1.-smoothstep(-px*.55,px*.55,d);\n let bevel=4.2;\n let k=pow(1.-clamp(-d/bevel,0.,1.),1.55);\n let dir=sign(p)*max(abs(p)-(17.25-r),vec2f(0.));\n let normal=normalize(vec3f(dir/max(length(dir),.001)*k+p*.0095,1.-.8*k));\n let diffuse=dot(normal,normalize(vec3f(-.48,-.7,.53)));\n let sheen=pow(max(0.,dot(normal,normalize(vec3f(-.27,-.54,1.)))),28.);\n var color=col*(.87+.22*diffuse-.11*(p.y/17.));\n color=mix(color,white,.23*sheen+.13*max(0.,diffuse-.55));\n color=mix(color,col*.51,smoothstep(-3.6,-2.5,d)*smoothstep(8.,16.,p.y)*.63);\n color=mix(color,col*.45,smoothstep(-1.1,-.14,d)*.73);\n return vec4f(clamp(color,vec3f(0),white),alpha);\n}\n\n// Shoot an orthographic ray into a rounded box in the block's own frame.\nfn cube(q:vec2f,paint:vec4f,angles:vec4f,px:f32,stroke:vec3f)->vec4f {\n let flat=1.-smoothstep(-.55*px,.55*px,box(q,vec2f(17),2.66667));\n let depth=angles.x;\n if(depth<=0.){return vec4f(stroke,flat);}\n let ca=cos(angles.z);let sa=sin(angles.z);\n let cb=cos(angles.w);let sb=sin(angles.w);\n let rot=mat3x3f(vec3f(ca,sa*sb,-sa*cb),vec3f(0,cb,sb),vec3f(sa,-ca*sb,ca*cb));\n let origin=transpose(rot)*vec3f(q,0);\n let v=transpose(rot)*vec3f(0,0,1);\n let inv=1./select(v,vec3f(.00001),abs(v)<vec3f(.00001));\n let radius=mix(2.667,4.5,depth);\n let halfSize=vec3f(17.,17.,2.7+10.8*depth);\n let a=(halfSize-origin)*inv;\n let b=(-halfSize-origin)*inv;\n let entry=max(a,b);\n let far=min(a,b);\n let z=min(entry.x,min(entry.y,entry.z));\n let back=max(far.x,max(far.y,far.z));\n var lit=vec4f(0);\n if(z>=back-.01){\n   var pos=origin+v*z;\n   let inner=halfSize-radius;\n   var delta=pos-clamp(pos,-inner,inner);\n   var distance=length(delta)-radius;\n   for(var n=0;n<5;n++){\n     if(distance<.006){break;}\n     let slope=max(dot(v,normalize(delta)),.035);\n     pos-=v*distance/slope;\n     delta=pos-clamp(pos,-inner,inner);\n     distance=length(delta)-radius;\n   }\n   let normal=rot*normalize(delta);\n   let edge=1.-smoothstep(.001,px*.47,distance);\n   let material=tile(pos.xy,paint.rgb,px);\n   let front=smoothstep(.08,.97,delta.z/radius);\n   let key=normalize(vec3f(-.43,-.72,.56));\n   let light=max(0.,dot(normal,key));\n   let rim=pow(max(0.,1.-abs(normal.z)),2.);\n   let gloss=pow(max(0.,dot(normal,normalize(key+vec3f(0,0,1)))),46.);\n   let side=paint.rgb*(.51+light*.53)+vec3f(.12,.14,.19)*light;\n   var color=mix(side,material.rgb,front);\n   color+=gloss*.39+rim*vec3f(.14,.19,.26);\n   color+=vec3f(.07,.094,.12)*pow(max(0.,dot(normal,normalize(vec3f(.8,.6,.18)))),6.);\n   // A cool edge and a restrained highlight keep pale ceramic legible on white.\n   if(stroke.r<.5){\n     let bright=smoothstep(.65,.95,dot(paint.xyz,vec3f(.26,.62,.12)));\n     let edgeFalloff=1.-smoothstep(-1.2,-.05,box(pos.xy,vec2f(17.),radius));\n     color=mix(color,min(color,vec3f(.955,.962,.985))*(.98-.16*(1.-edgeFalloff)),bright);\n   }\n   // Use the hit point in the rotating cube's own space, not screen coordinates.\n   if(paint.w>0. && angles.y>0. && front>.0){\n     let print=sigil(paint.w,pos.xy/34.);\n     let weight=front*angles.y;\n     let lighting=clamp(.92+.14*light-.003*pos.y,.83,1.05);\n     color=color*(1.-print.a*weight)+print.rgb*lighting*weight;\n   }\n   lit=vec4f(color,edge);\n }\n let alpha=mix(flat,lit.a,depth);\n let rgb=(stroke*flat*(1.-depth)+lit.rgb*lit.a*depth)/max(.00001,alpha);\n return vec4f(rgb,alpha);\n}\n\n@fragment fn fs_main(@location(0) canvasUV:vec2f)->@location(0) vec4f{\n let solo=arrayLength(&poses)==40u;\n let dim=select(3.,1.,solo);\n let cell=canvasUV*dim;\n let uv=fract(cell);\n let base=(u32(cell.x)+u32(dim)*u32(cell.y))*40u;\n let params=poses[base+0];\n\n let p=(uv-.5)*params.x;\n let px=params.y;\n let power=params.z;\n let ground=vec3f(params.w);\n let inkColor=white-ground;\n let ray=p.x-.30*p.y-(-133.+560.*power);\n let glint=exp(-abs(ray)*.255);\n let beam=exp(-abs(ray)*.075);\n let ambient=exp(-abs(ray)*.029)*.12;\n let cut=(1.-smoothstep(50.,82.,abs(p.y)))*(1.-smoothstep(90.,119.,abs(p.x)));\n let gate=smoothstep(.01,.068,power)*(1.-smoothstep(.394,.48,power))*cut;\n let lightColor=mix(vec3f(.62,.87,1.),vec3f(.28,.58,1.),params.w);\n let line=1.-smoothstep(.24,1.12,abs(ray));\n var result=vec4f(ground,select(1.,0.,solo));\n var mask=0.;\n for(var j=0u;j<13u;j++){\n   let idx=1u+3u*j;\n   let tr=poses[base+idx];\n   if(any(abs(p-tr.xy)>vec2f(28.*tr.w+px))){continue;}\n   let point=local(p,tr);\n   let paint=poses[base+idx+1u];\n   let angles=poses[base+idx+2u];\n   let layer=cube(point,paint,angles,px/tr.w,inkColor);\n   result=blend(result,layer);\n   mask=max(mask,layer.a);\n }\n var color=result.rgb;\n if(gate>0.){\n    let reflection=exp(-abs(ray+7.)*.118);\n    color=mix(color,vec3f(.063,.21,.42),reflection*mask*gate*.86);\n    let aura=(.22*beam+.43*glint+ambient)*gate;\n    if(solo){\n       result=blend(vec4f(color,result.a),vec4f(lightColor,.73*aura));\n       color=result.rgb;\n    }else{color=mix(color,lightColor,aura*.73);}\n    color+=gate*mask*(.08*beam+.8*glint)*vec3f(.81,.91,1.);\n    let stripe=mix(lightColor,white,mask);\n    if(solo){\n       result=blend(vec4f(color,result.a),vec4f(stripe,line*gate*.94));\n       color=result.rgb;\n    }else{color=mix(color,stripe,line*gate*.94);}\n }\n if(solo){return vec4f(color,result.a);}\n return vec4f(color,1);\n}\n","reflection":{"bindings":[{"group":0,"binding":0,"name":"poses","mangledName":"poses","type":{"kind":"array","element":{"kind":"vector","width":4,"element":{"kind":"scalar","name":"f32"}}},"kind":"buffer","addressSpace":"storage","access":"read","layout":{"name":"poses","mangledName":"poses","layoutMode":"wgsl-host-shareable-v1","type":{"kind":"array","element":{"kind":"vector","width":4,"element":{"kind":"scalar","name":"f32"}}},"align":16,"stride":16,"element":{"name":"poses[]","mangledName":"poses[]","layoutMode":"wgsl-host-shareable-v1","type":{"kind":"vector","width":4,"element":{"kind":"scalar","name":"f32"}},"align":16,"size":16},"runtimeSized":true},"bindingLayout":{"kind":"buffer","buffer":{"type":"read-only-storage","hasDynamicOffset":false}}},{"group":0,"binding":1,"name":"atlas","mangledName":"atlas","type":{"kind":"array","element":{"kind":"scalar","name":"u32"}},"kind":"buffer","addressSpace":"storage","access":"read","layout":{"name":"atlas","mangledName":"atlas","layoutMode":"wgsl-host-shareable-v1","type":{"kind":"array","element":{"kind":"scalar","name":"u32"}},"align":4,"stride":4,"element":{"name":"atlas[]","mangledName":"atlas[]","layoutMode":"wgsl-host-shareable-v1","type":{"kind":"scalar","name":"u32"},"align":4,"size":4},"runtimeSized":true},"bindingLayout":{"kind":"buffer","buffer":{"type":"read-only-storage","hasDynamicOffset":false}}}],"entryPoints":[{"name":"fs_main","mangledName":"fs_main","stage":"fragment","bindings":[{"group":0,"binding":0},{"group":0,"binding":1}],"samplingPairs":[]}],"overrides":[],"featuresRequired":[],"aliases":[],"structs":[],"hostShareableLayouts":[{"name":"poses","mangledName":"poses","layoutMode":"wgsl-host-shareable-v1","type":{"kind":"array","element":{"kind":"vector","width":4,"element":{"kind":"scalar","name":"f32"}}},"align":16,"stride":16,"element":{"name":"poses[]","mangledName":"poses[]","layoutMode":"wgsl-host-shareable-v1","type":{"kind":"vector","width":4,"element":{"kind":"scalar","name":"f32"}},"align":16,"size":16},"runtimeSized":true},{"name":"atlas","mangledName":"atlas","layoutMode":"wgsl-host-shareable-v1","type":{"kind":"array","element":{"kind":"scalar","name":"u32"}},"align":4,"stride":4,"element":{"name":"atlas[]","mangledName":"atlas[]","layoutMode":"wgsl-host-shareable-v1","type":{"kind":"scalar","name":"u32"},"align":4,"size":4},"runtimeSized":true}]},"sourceChecksum":"fnv1a64-utf16le-v1:15cd803f0bbd8a9a","producer":"@vgpu/wgsl/prepare-v2"}
const art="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AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEBST3nm5sbd95/duPdtOxuv/huX/6zF/x3/LP43oD5Pv/vkxv0fv7rxtt+9c2yLfyf+XaAOMb+vivuDLf4boGyv3N5dO/YXLf5boEz3PXypd+wvWvwZQFmeee/pwbG/aPFnAeV46LM3R4v/11+67oJCg3O/NQC0t++XB4Ay3f/z10aP//gzgfzFfn3s+JcDgDKMHfuLBoh/QPwD4h9Ktfw8bJx3j//3RQ9tb3zHy06J/0riP+5l3NPle+x557bFeZZ49v24/h5n6KLfPPEpJ8R/YfEf9yzifNU5yOgDzja1I/rFqrg/2N7yhdtF9ZHW4z/uVdyzdX636BOljfOsH/tDauN3339O/Gcu7tGQMw7GgHp1ef/NqvacV26J/wpjf/n9R9Tn3rddGCUGYl2Z+xzRYvzHPVl3zX9Ue9FD5wVMZcZ8Hjb3Z2FajP8xn3mKvkI9Ys0+ZhzEPCP+8zLW3O955/q88vze6LGQcx6gtfgfe3z/s3cfnt8TOJUYe27IfQ/QWvyneN9B7ms85o2HnJ+HbS3+Uzzv7Lyz+F/Vcq0DtBT/cQ+cd2SOeMg1B9BSPKTY+4v/urzhkzeS9I9ccwAtxUOKvb/3ndXlNY9eaSoH0FL8p9r7R5+hDnGeq6UcQCvxn3Lv7wxgPeJ7ti3lAFqJ/5R7f99ArstbvrDfTA6glfhPtfePvoIcQKk5gFbi394fOYA249/eHzmAduPf3h85gHbj394fOYB249/eHzmANuPf3h85gHbj394fOYB249/eHzmAduPf3h85gDbj394fOYB249/eHzmAduPf3h85gHbj394fOYA249/eHzmAduPf3h85gHbj394fOYB249/eHzmANuPf3h85gHbj394fOYB249/eHzmAduPf3h85gDbj394fOYB249/eHzmAduPf3h85gHbj394fOYA249/eHzmAduPf3h85gHbj394fOYB249/eHzmANuPf3h85gHbj394fOYB249/eHzmAduPf3h85gDbj394fOYB249/eHzmAduPf3h85gHbj394fOYA249/eHzmAduPf3h85gHbj394fOYB249/eHzmANuPf3h85gHbj394fOYB249/eHzmAduPf3h85gDbj396f2nMAD3325sbd958V/wfENYlrY+9PzTmAKcaBkuI/ddzb+5NTDmCKcaCE+J8i7u39yTEHkHocyDn+p4x7e39yzAGkHgdyjP854t7en5xzAKnGgZzif864t/enhBzA2ONADvE/d9zb+1NaDmCscWDO+M8l7u39KTUHMHQcmCP+c4t7e39KzwH0HQemjP9c497enzG88vxeln37uHFgivjPOe4XLe4dDJHyedRU40DK+C8h7uf+/jp1eeizt4ro74txoMQ/e/yf9ZaOyyieee/pYvq99niLewZjSfVeCq2Ob64iF6jJ+VG3u+8/l21NsOUW9yTuDaQW76mxFshrzp/6G8vwlGduGgdmjvu4B2AcEPdgHBD3YBwQ92AcEPdgHBD3YBwQ92AcEPdgHBD3YBwQ92AcEPdgHBD3YBwQ92AcEPdgHBD3YBwQ99DyOCDuob1xQNxDe+OAuIf85fD9b0D8A+IfEP+A+AfEPyD+AfEPiH9A/APiHxD/gPgHxD8g/gHxD+Jf/IP4F/8g/sU/iH/xD+Jf/IP4F/8g/sU/iH/xD+Jf/IP4F/8g/sU/iH9A/APiHxD/gPgHxD8g/gHxD4h/QPwD4h8Y21u+sD967MefCeTv/p+/Nnr8x58J5O81j14ZPf7jzwTy96KHzo8e/3fff86FhQI85Zmbo8d//JlAGe57+NJosR9/FlCOJz7lxCh1gIc+e+vP/iygLE+/++SgMSD+2/gzgLbGALEPdYjc3TpnAuLfle+Dujzz3tMbrzy/d+h6IPb58b/FvwO0MR6IdwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgNFtPvc7Nl0FaNPepUf2rn5x5+qZH3vFGVcD2nL6h156+s7//g/uRLv5Lz51c+eDb9mxJoB2XPvSzrXFGLBol3/9Q5djbHB1oJ01wMEWa4Kzbz111lWCet36o0/dOmoMWB4HTjztySdcLajLuf/89Lnj4n/Rbv/bz92OHIFxAOoR8bz/73b3u4wBxgGoT9QCu8a//ADU5bg8YJdxYOv1r9hyFaFcq/KAq1qcJTr50s2TriSU5/zDD5wfEv+LJjcA5Ymzf2PE/2JP4AwRtLUHOOwsobUAlOHS3z53acz4X9QL5Qchf0PqAKvaxQtnL1oLQN7WOQu0brv+lb9zXY0A8nXlc3/1Sqr4X7Ttdz+w7UpDfi787FsvpI7/aLsX37frakM7OYDD9gNyApCXqeJ/cVZATgDyceP3/u6NKccANULIR4pzAF1avIvA1Yd5TZUDNAZAfqbMARoDQPwbAyAfc8e/MQDmk/Ic8DpNXQCmd9i3QeZoURt0PgDajP/FGOCcILQZ/84KQ9vxv3ifkDsD6U3xHLCaAORpzjOA8oFg/j8uF+AOQVv7/+UWzyi5S9Bm/EezD4B2498+ANqN/2jx3TJ3C8ZVQuw7Gwhtx3+0vUuP7LljMI4cnv9ft8X3S905GC6euS0t/q0BYBy5nv2zBoD0cj77Zw0AacU3OUqMf2sAGCbip9TYjxZ7F3cR+onna0uO/1i7uIvQz1zf/vHOULD3lweEecTzdKXH/qI5EwzriWdpaol/7wmD9cTztLXEf5xhcEfJVdTZcpqjSq/7Hdb0MnIUcR/PrcYz9rn8TKWe+VUHoLTYX/TPnOK/hry/dwRSSuzntEYt/cyPs0Dk7qjaWg4/29Uv7lytMf49D0AOohYd+/0c47+mmr8cADk6bn6d+2eLs3I1x7/ngZjTqjM1c/5sNdb8nAMg9z1/LvFf+9yfOgcY70n0DQKO0uU83Vz5qRLf8ZnLswDx5128cPbi4s+Pa6m3s6zreZq5+k7NOf+U1zj+rINnJZwz4OC++qh8fw7x39LcP9azQAfnfOcMOMrlX//Q5VzrU9GPazzrl7IGcNic71ukjDG3Tl2fqvGcf6pzwMfN+b5DSN+c31zx30K977DW5zmLLnO+bxGzrM85+imfAWop59f3Gq8z53vnEMv67KunmjdqerdPqncBrDvne+cQQ+b+qc4A1X7Gf+g1HjLnO2vIxsDn51OeAYq+XdN7vcaO/6FzvncOMfT5+ZQ1wN2L79ttPfYPi8ux5vxcznNR5tyf8vxYid/xniL+x57zPW/YrjFiLEUOMPb8Xc8gttBij5Vqzp+rnsP8xqqpjVk7avGMX5d5eaprIiraMGZefcwcgHxfPc8bka8xn58fq3Yk3zd/cxa4fse902+uOmDrZ3y8c4hSan5j1wFqfYd3iS3mBRFStxR77Og3fdYAYj+/5nngeqV8ji7qCVPXHzU5ALqLdXoO76tQ45cDYHpT1JHjHUJHnQmIf372rafOiv18m/cB1GnKZ+kivqOet/3uB7ZPvep7Tu188C078f8X974/Tp1rf00OkLby/ppvD9J23l/z3mHyps6uqQG0K+6nfq2pAbRJ3l1TA1D30zTPArfFs3WaGkC7xnzWX1MDoCzep6WJ/zbFeXt9WevTYt0ogsq27jd9Nc37gOX+NE38l88zP5ozAO2KMVw/1sR/m5z703L5tgvT04c1ZwDb5JlfTfyr/Wma+Bf/mib+2xHnN/VhTfyLf231WZd43m3/3+3uux7iX/y3+b2beFeCMUD8i//6243f+7s3DnvPtTFA/Iv/tp9tNQaIf/FfX7v1R5+61fXbFt6bJv7Ffz0tnoVa9zxr6+9NF//iv4YWcdz3Orb8DHWcIRVJ4r/UFnv4Md5j2eo7FEWR+C859sf8jmWLz1KLIvEv9h8XuYOoGbZUHxVF5Yp1b6t1/VT71pbqgt7/VbYWn/+J2E/9zopWagLiX/yL/cO18F5F7/8vW0vv/o9zPVO/q6r2XMDycxGUqYW9aopcXxeRY6j5+jr7U74WalZDzvYMVfPZINFTvtr3qfH7GWPV/mhvfsolPx15h9r2Ab79pwYg39duTVDurx7yffYBcn9ygOrSadX0vgBRU4+angOIdX/O17qG5wTl/uQA1PrazQXa+9enhvx0KfNS6est7/yoTw3r0lJyUiWvAaz961T6s8ClPYtW6hrA2r9ekTuzJp1Gqd9etvavV6lngUs9i1bansvav26l1qdLnZNKu96511YYrrSzQKW/g6aUPVfkK0WHPKA5aVylPH/lXT/ygDm2nJ7xqTUPGHN/6deZ7kp5Vu3K5/7qlRqud+7vCTP3WwNY+6eTc93F3G8NYO2fVs7PX3jPh1qAtX965n7MS93bGN/sNNaq93O8XM+ouc7OVZBejs+q5f6Ojz5yOgcQ99s5fxZyOxNU49yU017LM37kvD6tsR6dS/xb93PUPiCXMwG15f4WrPsxR61uOb7bu4b4905vVsnhXFCt11atD7mAdt9B0fI3EinLXOdVajv3N3f813w9SZsPnOO5tZqfRZtjLeV8L31Frnjqs0G1xv/U7wIT+4zVb6ccA2qN/ylrK2KfUseAWuN/qvO/nucl1V5ginxArXWqKd4BIvYpPSdY6xmV1PUU7/CihjGg1vi//W8/dzvVmV5ne5haqjNCNcZ/qtxfjMPO81NTTqvG+E+x93emjxzEs3pj1gZqjP+b/+JTN8dc73uOh5xEfXCsnEBtfXvM73/EWV51fXI1xjfva4v/MfIk8V6GWt+JQH25riHvEanp3VQxVw/J+8da37u6KLHf9533aqpjD8mPRn7PWp+SxZp13bVATWfY+uT94pyQmh615QW61ghqeT/lunN/jHvy+tQq5rTIX7cQ/133/TEmxjrffE8rYo5bVSusYb2zKp8f6wP7e1oVZ9aPyg2U/Hsd956PWNs4qw/HjwMlv//7+lf+zvWDZ/RjrrfGh27jQKl5sMW6X8xD/3GgxPiPvbxcHgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwDhOfNsTT7gK0KYLb3zJBVcB2pz7b3/ijbddCWhz7r/z2JvuuBLQ5twv/qHduV/8Q7tzv/iHdud+8Q/tzv3iH9qd+8U/tDv3i39od+4X/9Du3C/+od25X/xDu3O/+Id2537xD+3O/eIf2p37xT+0O/eLf2h37hf/0O7cL/6h3blf/EO7c7/4h3bnfvEP7c794h/anfvFP7Q794t/aHfuF//Q7twv/qHduV/8Q7tzv/iHdud+8Q/tzv3iH9qd+8U/tDv3i39od+4X/9Du3C/+od25X/xTm/P3v+C8uV/806brj77u+ul77jpt7hf/tGXzGU/ejD4dMWLuF/+05dJbv/dS9OlrH3z1NXO/+KctNz/2Yzdr7dcp5n7xTy1iz7/cr2vLAaSY+8U/tdg7e9/ecr+uKQeQau4X/9TiYHzUlANINfeLf2pw7lXPO1dr304594t/anDlva+8cljfriEHkHLuF//UMD8e1bdLzwGknvvFP6WL875H9e3ScwCp537xT+nivG+N/XuKuV/8U7LFed/jWqk5gCnmfvFPyRbnfY9rJeYAppr7xT8lWz7vW1MOYKq5X/xTqoPnfWvp41PO/eKfUh0871tLDmDKuV/8U6p15shScgBTz/3inxIddd639BzA1HO/+KdER533LbmfzzH3i39Kc9x535JzAHPM/eKf0hx33rfUHMBcc7/4pzSrzvuWmAOYa+4X/5Sky3nf0vr6nHO/+KckXc77lpYDmHPuF/+UpMt535JyAHPP/eKfUqxz3reUHMDcc7/4pxTrnPctob/nMPeLf0oxVqzkkgPIYe4X/5Rg3fO+uecAcpn7a4z/6Csipi59zvvmnAPIZe6vLf4j9qNGJGLq0fe8b659Pqe5v6b4P/ncEyfjutb67edW9T3vm2sOIKe5v6ZvpCzOhdb23cfW9T3vm2MOILe5v5b4333XfbuL3yfWAaKmDkPP++aWA8ht7q8h/g/mhkVNPYae982p3+c495ceL4s9/+J3ufXxH7slauox9LxvTjmAHOf+0r+PcnBvWNM3n1s3xnnfXHIAuc79caayhj3/oqn91WOs87455ABynfsjv1LDnr+W773yDbV8+87cn3bPX9v33hn3vO/cOQBzf9o9/3JT+6vDmOd958wBmPvT7/nV/uqS4rzvXDkAc/90a0K1vzqkOO87x5xh7p9mz6/2V5cU533nyAGY+6fZ86v91SPVed+pcwDm/un2/Gp/9Uh53nfKdaO5f5o9v9pfXVKe950qB2Dun27Pr/ZXj9TnfaeaO8z90+351f7qkfq87xR7R3P/tHt+tb96zBk3Y+UAzP3T7vnV/uow1Xnf1OtHc/+0e361vzpMdd43dQ4gh9+j1Lm/z55f7a98U573Td2HcljHlDr3r7vnV/urw9TnfVPuIXMZy0qb+4eOm2p/5Zr6vG/qHEAue4BS5v6+e361v/LNcd439Toylz1ACXP/kD2/2l/55jjvmzoHkMMeoJS5f8ieX+2vfHOd903dl+beA5Qw94+1TlL7K9Oc532PahG3OfXtWuf+Mfb8an9lm/O8b+o60px7gNzn/jH2/Gp/5cvtrNzYeaQ59gAlzP1j7PnV/sqW2zmZaPEzlf475j73p7gmoqk8uZ2T3f+VN+7HunTsda65P82eX+2vXLmdkUuZQ55ynMt57h97z6/2V65czvtOETtT7QFyn/vH3vOr/ZUrp/O+Y9b85lzr5Dz3pxwD1f7Kktt53ynqR6n3ADnP/Sn2/Gp/5crtvO8U+aPUe4Bc5/5Ue361v3Lldt537Jrf1HuAnOf+VHt+tb8y5XbeN0XNb+o9QK5z/xR5T7W/suR23nfK3HGKeMh17k+951f7K1Nu532nnDtT7AFynPun2POr/ZUnt/O+KWt+U+wBcp37p9jzq/2VJ7fzvnPUjcYcA3Oc+6ce49X+ypDbed+58kZjXYcc5/6p9vxqf+XJ7bzvFDW/lOug3Ob+Kff8an/lyem875Q1vxRr5Bzn/in3/Gp/ZcntvO/cOeOhe4Dc5v658rpqf2XI7bxvDvHTdw+Q29w/x55f7a8sOZ33naPmN+acmdPcP9eeX+3P2r/0elGfPUBuc/8ce361v/LkcuY3t3zRunuAnOb+uc9y2fuXI+a6G4++7kbLNb+hMZTT3D/nnl/dv0xxv6Lu1mrNb+geIJe5f+49v7xfueZcM+baZ7rsAXKa++fe8+c4jpN/LqDkZ+Rz+dlzeH4rtz0c+ecCcqn59dkD5DL357Dnl/OTC6ixTnTcHiCHuT+HPb+cn1xArWfEj7oWOc39rZ/ZpsxcQAn7xaP2ADnlLGLtLedHSbmAkvrNwT1Abmf95nxvq5yfXEDta8aDe4Ac6xVzrAHk/OQCav0O9lF7gFzf6zfHGkDOTy6gtprfqj1AzuPWlGsAOT+5gJaeDYt1UO7f8J1qDSDnJxfQ2nuhor+XsGeZYg0g5ycXoO+0uQaQ85MLsG5sdw0g5ycX0DcXIGdU9hrA/WNILqCkmp81gLUb4+UCSqz5WQPI2zBOLsD7IMtdA8j5MSQX4FswZa8B5PwYkguwdix3DSDnx5BcgLxRuWsA946huQDzR7lrAOs2huYC1PzKXAPI+TE0F6DmV+4aQM6PobkANb8y1wD2bAzNBaj5lbkGkPNjjFyAub/MNYCcH7S5BpDzg3bXAHJ+0OYaQM4P2lwDyPlBu2sAOT9ocw0g5wftrgHk/KBN9vwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPXaet3m1u7HTu1e/dyDV1O2+Dvi73JtXJvar00pLjzy8gt3/qd335myxd/p2rg2tV6bkkx9DxfNtXFtar02pTj9iu88Pdd9jL/btXFtars24l8fd23Ev/jXx10b8e8+6uOujfh3H/Vx10b8u4/6uGsj/t1Hfdy1Ef/uo2vj2oh/99G1cW3Ev/vo2rg24t99dG1cG/HvPro2ro34dx9dG9dG/LuPro1rg/vo2rg2uI+ujWuD++jauDa4j66Na4P76Nq4NriPro1rg/vo2rg2uI+ujWuD++jauDbi3310bVwb8T91O/niZ5x0bcS/+J/XHPdw/6vv2ndtyv7GTdxD16Z8c3zH7dzWPedcm8Pb+Xe+7HwJ1ybuoe//1SG+rbr3sVN713YfvJayxd9R2vptymtT2jdu4166NgAAAABl2Hz2UzdP/cB3nkrZ4u/o+vOk/lmiuTb1XRvWE+dwrn/xTdenquHE33Xc/dx538t3pqwpxd+X07U57lyUa5P3mbESTXkPl+/lYT9L1HjmOFNyVG3JtSnj2tB/zT/XGbfD1gBR553jZ4m/17Up99rQT27nuOOsxxw/S/y9rk251wbxL/7FP+Jf/It/xL/4F/+If/Ev/hH/4l/8o4+Lf/GPPi7+xb/418fFv/gX//q4ayP+xb8+7tqIf/Gvj7s24l/86+OujfgX//q4ayP+xb8+7tqIf/Gvj7s24l/86+OujfgX//q4ayP+xb8+7tqIf/Gvj7s24l/86+OujfgX//q4ayP+xb8+7tqIf/Gvj7s24n9uc37H4cS3/4UTB38e37jw/Q/f/5jWjS+9+UYOc8pGht+4muPaxN/p2qx3begvvqk45b2Mv+uwuX/hwiMvvzBlnzr/zpedz+naHPeNy6mvTfx9pVwbhu8FYm+Vsq2zdkv9s6yzj3Rtyrk2AAAAAHyrqPHsfuzU7tXPPXg1ZYu/Y1VuKWoDO+97+U7qnyVa/D3H1SKmvjZH1dpcm9XXhn6mrilFO7d1z7mj+vftf/6u21P+LPH3HdXP57g2R9Xccrs2UTfN5drQ3xxnSqJf5RJvx/Wruc64uTbrXRv6mfMc92FnOZxxd/7f+f824l8fd23Ev/jXx10b8S/+9XHXRvyLf33ctRH/4l8fd23Ev/jXx10b8S/+xb9rI/7Fv/h3bUSu+Bf/rg3iX/y7Noh/8S/+Ef/iX/wj/sW/+Ef8i3/xj/gX/+IffVz8i3/0cfEv/sW/Pi7+xb/418ddG/Ev/vVx10b8i3993LUR/+JfH3dtxL/418ddG/Ev/vVx10b812SOe7j/1XftH/az+MaN7//4/s+05uhX8e24w36W+NZcjA1Tj0WlfP/PtfH9vxTi26p7Hzu1F2u9lC3+ji7fuI37nPpniRZ/T5dv3Lo2+V8bAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADSeuJ/9IQT33HiKae09C2utR5HTrH/+le88PrbXnvvHS19i2ttDEDsGwP0QMS+MQDEvjEAxL4xAMS+MQDEvjEAxL4xAMS+MQDEvjEAxL4xAMS+MQDEvjEAsa8ZAxD7mjEAsa8ZAxD7mjEAsa8ZAxD7mjEAsa8ZAxD7mjEAsa8ZAxD7mjEAsa8ZAxD7mjEAsa8ZAxD7mjEAsa8ZAxD7mjEAsa8ZAxD7mjEAsa8ZAxD7mjEAsa8ZA8S+2NeMAWJf04wBYl/TjAE1e+VLnrun32k5teiTInO6+f8Nr3jhDf1Oy6FFXzT/T+vpT33Sybe8+qX7+p82Z4s++JQnPXFTRM4zBuiD2pwt+qBInM/d3/n0c/qhNkeLvicC53ffC7/rkv6oTdnuff4zL4g8NQFNrh81AU2un/nHgFxrAs6IlH+266FXvfiWe6gu2H/d+Jxdd2jVPu45u7nW+eT6y/Ccu562JW9Unrg2ud636FPuUDle9Nz/+Ly6kTqu+6UmkOFa8ra15Lfs2W7L9TO2+7//7mu5jgFySf9/zjbL2I++I4LK71+51gVbrwnknOtX56tufakmkN3+LN9cv2d66hsD1ATykXOuX25GjlmO2X2gPrk+K9RKTSDnXL+zGa3sO/OtC9acc8o516/O11beWU1g+msu109mc5GawGRrrjxz/Z7paVfOdcGa9qK55vo900POzwrVkIvOOdfvmR42Mn5WqPSaQM65fnU+vnl/qiaQIL8i108xcn1WqLSaQM65fs/0cFy/zbUuWFJNINdcvzofHfesagI95Zzr90wPXccANYH15ZzrV+ejhr6ca01Arp/a5PysUE772Jxz/Z7pYVguK8+6YC41gZxz/ep8jNG/1QSOGx/l+ql/DFAT+Fa55vo900Oi/Na+/Fb2+VHP9JBErs8KTV0TyDnX75keUsr5WaEp1rw55/rV+Zgm59VmTUCuHx6X67NCKWsCueb6PdPD1HKuC6aoCeSa61fnYy6t1ARyzvV7poe5x4CaawI55/rV+chBzs8KDVkby/VDN7k+K9S3JpBzrt8zPeQo17pgn5pArrl+dT5yVUtNQK4fBu2Zi60J5JrL8EwPpci1LriqJpBrrt8zPZQm52eFDptHc871e6aHEuX6rNDBmkDOuX51PkpWQk1Arh/SyfVZocjz55rr90wPtci5LqjOB+nl/KyQZ3pgmjFAjHumh3bl/I0suX5IL9dnhTzTA9PItS6ozgfpqQnI9WMMaLkm4JkeWtdqXdAzPfC4XJ8V8kwPTCPXZ4XU+WAaLdQE5PrhaLk+K+SZHkiv1rqgOh90U1tNwDM9sP4Y4JkeaFcNzwrJ9UN/JT8r5JkeGK7EuqA6H4yjtJqAXD+MPwaUUBPwTA+kkXtd0DM9kFbOzwp5pgfSy/FZIXU+mE5ONQG5fpheDs8KeaYH5jF3XVCdD+Y1V03AMz2QzxjgmR5o15TPCsn1Q36meFbIMz2Qr5R1QXU+yFuqmoBcP5QzBoxZE/BMD5RlrLqgZ3qgTGM8K+SZHijXkGeF1PmgfH1qAnL9UI91nhXyTA/UpWtdUJ0P6rSqJuCZHqh/DPBMD7TrsGeF5PqhHcvPCnmmB9oTNT51PmhT5Pnl+gEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAnL3o5HeefPv2q7Yv7L559zNXf+rqH95+9Pb/eOejd6LF/x3/LNp7dl678+Nnv//sU0886cTUP2P8nfF3x8+w+HkO+znjd4jfJX4ndxYO912bT9/80MUHLn755s/eXMTQOu0L1x+5HnGWciyIPzv+jvi7+vyM8bvF7xi/qzsOj8dUzJF94umoFn/emDEWf1aKn3GOdQvkIubS5TXz2G3oOJAi7pdb/O5xDfQEzPnpWuzR1/0Z47+Z6uezFqCl2O+7fx7S4u/skoOLf6dvDmLoz2cMoHZzxP7yevuhcy8/d9TPFv9byv1IlzFAD6FWU675V623S/rZoHSv3XrJVg7xdVic5RL7ixbXSo+hpj3/nOvqo1qcz5lzP3LcPkUugFr87b037+UWY7m391x43QU9h9JFDV0892vOCVK6mMfEsjUAbZqjll5Li2unB1GqOEsjjoc1zw1Sqnec/6HzYnhYi2uoJ1GiX7nyjitieFiLa6gnYe/fZnMmmFKJ33GankRp4vya2BX/tOkHTj//tNgdp8W11KMQ/+IfxL/4h5w5++MMEG0Tu/J/iH9N/NOe37rxMzfE77AW11BPokTe+zG8xTXUkyiRZ/89/0O71ADk/mnbP91/dF8c92tx7fQgSuYZYM/+0q74po5Y7teO+1YRlMBzgP3X/r4BQA3UAdX9aJdngTzzQ9v++1s/e0tcd2txrfQY5AHl/aCWPKCzAN3mfnk/auQ8sLkfeQBxbt+PPIBm7qc93gvgOX/mF9+Xv+/U809Fm/Jb884DzFvvn+u+M494hvTt26/avrD75t0u3+T6zNWfuhr/bvw3qZ4/dSYw/Vm/5fse97TL98ZT33emETWkuI9jfIPvD28/ejv6xY+f/f6zY9Wm1APHP+cff07co7hXcc+G/mzRd6IPqUeWFffv2XntTso+G/1rjPXqa7destV6/Mc1GGM/Ffck5c8Zfco4kLfoS2OM++vMDzHfDPmZW34/wNDn++PaT/mN5ehbY4xXjC/1+L9qHOg7P8R/0+KZgL7n/Bbruzm/rR59TcTls97vktvJeT3Q4nsC++TXpp7vV+WI7Qfml0vsL7cvXH/k+rr5gXjPrXf6Hr2/j2ua2+8RfU8Etrnm79I+dPGBi+vMES3UBNep9cW1y/0e2wvMo5RztOvkjKK/13w2MH63ruPh1Llc55bL2vOX0jeW54kufb/WcwFd6/wlzPmHjfFyAdMpdZ0cuasuea/4d2oaA+J36fp755LfW3uvd+mBSyIzvTivXXo8xJmyWvY3Y62P45qU/ntaA6RXyzs0uuwHahgDVsV+iev9I88IXnjdBRGaVqnrw6PqhKuePyu5Lrgq9uN3z7GuN2R/J0LTqfGcTOSOVu2NS8x3rKrzxe9cWg63S/M8sZpfihphSWPAqtiP+1hj7KsFyvun7Dsl/P5dYt/5Jvr4tWv/xbXaz8etqg3kPAas6vupn8vOoUUfFaniP+WZ0qg1l1b/riXHL/7n09LzcavGgJzW0av2La3E/qKJVPHfyhgg9sX/VFp8T8aqMSDqBnOcFY6/c9Uzzi3GvveY2/9Pfa5s6ucFupznzzFHYf8v/ms+RzvFs8NdnuFt+RtH4j+d1r+f2WUMSPk+0ajviX3PAMzFd3O6vS87xdq7y/Otvm047XeMWhNzT+v9q8vzAotYHCMnEH9GlzOttZ7n9wxwXnw7s/v7ZiImh1yv+G+7jDUlvo9J7r9M1pjfeHa46/u0+uQE4r/p+ufX9AyvZ3/sAUppn7j89stdr9s67xFY5/3c8TO4F9b+U/Lt3H7vnYu1/HFnqOJ/W+e7HK3W+D33N68a3gE417rzqP1A1/W+fZj3flgDlFkTOKw+0DW/L9dv7rcGKD8feDCO1x035PvM/blo/TzgkHxgX/J9zvs5D1DPtzWNt+r9pe8Davxe1pDW59vaXfYKru03n4u07ncmKNf30I9Zi44/q6bvLjjrUx+16HS5AHt+3/pTE2xzjrK2UusrScvvCBnjXIA6v3d7lOwzV3/qqr7a/T1dq+JfbvUbLfqWCMtXi++btP7P632syP/l0OI8/1jXNuU7xeT/MEeN2+I5vrHrfy2+e139L39xBkOOyvmfOXKrzv/Mz7Mozv/O+cyVCJyP/phuzy8X4Pmf3Nf9+t963+U4bE3f5/lfz1x5/nduzvoNq/NH/ir2sNH6vP/DuQBnAs395XwTZHn+Puw8f/wz7/+yBjD31/3+z+Oe44v/zfs/rQFy5v3f/fJ979l57U7XP/ft26/alg/0/m9nfcrP9x213u/y/HDXP18+0Jkg9f5p831dv/815HrFf9v1+1/ygc4DWPvnk+tf5PfHOOfW9fufxgB7gJR8/7vj978vPnBx9DzjxQcu2putbr7/nU7r5/1WzcN99/pj5gRaHwOcB0yn5Xf7rIr9qD9PkRvp8p2RlscA7wgS/1PPKVO/p6vLe8VaPRsg/tNp8R3Uq86VRD5gjuef4+9clYto8ZyWGkA6Yj+/dfaqfUmLY4BIFf8txL4xQPzb/08f+zm+53RVfbCVMcD+X/ynfH9Pzu84XvVu3PjdxD991T6HrFpHl/B+81VjQO21Qc8BplNr34lzs6ty6SV926DLGFDrWWHPAKVT4ztou5znL/G7JqvGgFqfF/AekLRqeg99l2d4S94zdzmzWNOzw9E3RWhatTwDEPvEFs7RdnlmoZa8jrP/6dXwDHCXd/TXlOvosieuoTbg2V91gFXrwy7P7tf23e2u3yGPf6fU/Z1vAk67Bigtd9Rlvb9R8ffM4nfq+j6x0sb3ru9jor1aYJfa3nLfr/n9Zl2eHV6Ia1bKGK/mZx9w1JpwnXkh5bs7SqkLHhwPc3+O2HmfeeV4JjhqWuu+B6qFs7Hr5D+XxbXMsU44xfcWWT1H5DIGRO6qz1qwxW9r9/lGeVzbXPKD0efs+e0FFnEfc1qf/hD/TYvvNYnfue/1ijr7nOOAXH+eps4Z9Z3vW9vzH/c+0aE54CnHgfi71vnWIvPsB1KfEYy1xhjveY6+5H3mw+Mp7kXq9V/0Kev9ssaBWJOPMT/EmiL6V8w3Y/WB+HNqrPOnOhfQ9ZrGPYp7NcY6cMi+jnxErinuY/SLLuNB5Hbi343/pk+eqobaZQ01tOX73iVHHH0j9X0nH3HWLtaO0aYc433HaN7v5sS9Xtx3z+syNd8w9d5s2uQbec7R0m5OssVa/zpnAvQSatX690utAWh57lfvm7YeCPb91gAwN/t+eQDapN6f93kASMlZP+/VoN28n3iWB0TeT5MHpC3xjiix7P1atEnNf9geQA+iVC2+1y+H9wRCDlp6p28u7wqGXKj7qQPSLs/5j/OebT2JEonfcZqehPgX/1AKuX81ANrlmR/PAiH+NfGP+NfEP/J/mvwf4l8T/9Qtl2/Vl9x+68bP3NCTKJFnfz0DTLs8/+P5H9rlDJCzP8gBiON+La6dHkTJfPOrf4trpwdRsvi+vFhev/3T/Uf349rpQZTuQ5ceuCSmzf20Kd5jH/NZju/WiJbj3O/d/9TktVsv2cr1vVq5vacsrpUeQ21yibPD3qmX888GtYjzrHOuq4/7pk78b3PuU5z1pYVcwBxjQPydXc7SxL8z189nz08rY8CU6+0+ufQpzy3EtRD7tCbOtqdcb0dcDamhx3+bcpxatR8Ba4Hp436KccCcD98cY3FOqO/zArF/jvVEypiKPzv+jr75gfjd4nd0rg+Oz8FFnMUcGedzlseEWDMvzu3EHj1q5XPMo/F3xt8dP8Pi51ney8TPHP8sfof4XTzHBwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQh1ecuufUt5/4thOuBNTpxSefezLi/JGdB3f++sW3Xty9+oGr//jmx27+mzuP3Yn2itP3nHaVoHwxl7/uzPediViPOF/E+HFN/EOZnr35jM2f3H7d9sd237W7PKev08Q/lLWej/n9S9cfvd4n3sU/lCX277F37zvHi38oby8f83yKmBf/kOlcf/qe07GfTxnzy80Vh/nn+sjjpZ7rxT/k5czZV5396u1P3J467sU/zBv3c8z34h/EvfiH6cRZna5n8qZqu9c+eM2dgbQitzfnHl/8w/TirN5Y5/TEP5Qjzu7kGveL9uFLb73kTsF4opaf2z7/qPbIhTdecMdgvPV+Trl98Q/T2Dr3qnM55viOa/dvndxy52CYeDavpLj37A+MY8pndcZu3v0Hbca+s3/Qbuyr/UObsR/tv7ny3ivuJLQX+2p/0G7sR4t6pTsK3cR8WUvsq/1BdzFX1hT7cv/QTZzpLe1c36r239149IY7C8eL8zElnefv2j6+d3bP3S2rH8Y3IKK5GtPJ+dl9ub92RK6my32N/hrPnkaLM+nxDHq0eOecbz23ne9bbrGncYfri/+ubTFOxNgQ76ayrvjWPX+tsS/3J/6PGxdi3RDrhZbniFrX/c79iv91WuS9P3n5vZdjPIj311r3O/dHO/F/1Pqg1rVB7et+537KFHm73PpR1MViLKhpXVDzuj/a/7D/K/uiqUxZ7ymvfuBq7BFKri/UeMbPM3/if+p8QdQUShsHaj3no+4v/uccB0rZG9Se81u0VnK4NfrKrY/fKrHPxTOzOfe7mPtrO9/vzH99om5bat+L+IpzRuZ+3/qhvfhfrh/mVDv8/9q7m1+7rvM+wAf1h2BblmmrtGrZVmk7VqvKsYkmVRzEDem6KIzIgYSidVqgjaRMYsAuxExswIAhOm46aC2Qg9R2RmQtoOkgBZmiTYBOyLRoRwHIAu00JNBOCxHoH8DizdUJj6j7cc7Za+39rrWeB1iwYImX9+67f/vs9a537xX3JSNkX89v+3r6nIp1www1wngOboTsu/eX/4z9A0t+Jo0y71f370OP69ORv6XOzVHm/fb56EOWHuBaawRzH88R1vu966MfGXuAS9cG5/qcGqHXzx6f/Yn+bdeAAmspN37rxgjZj54RqbEG6BrwwAjP+Kn7WQNwDRh7zS/uFdX9rAG4BrzdKGt+3vPRn5HuXdfPFZc8flEL89lPy0bKf+m1wVHu/X32qwGqY4157++zv2//9MJXLoyW/xLPr4xy7++zXw2gxxH9elM+10a497feP4ZW3wWy5DPsIxwf7/Ydwyh1rFLzgBHu/b3bcxyjzGWP6gvY9XjFfUPvNT/v9htH788Cla5x9f5efzU/c4CRRqzjbVsL7P1a6d0+Y+r5fQAlP/N6niu577cO4B5g3Lm/Z/vHNtI7rPa9B+j1PT/e68NI76/e5x6g1+MTc349voRY9x35GnDcswE9zv1jzu9d/qyN2g+8TT9Ab/Mj2cda4Pb7Wvb2rKT3eaEOsP1zAT3V/mQf9wBHPxv48PHoqe8nnvl2huMeYPtn33rpj7JvL9sauR/g4Zz0cCzc87OrWBu2DtD+uqjsYz1w/3WAVp/5izU+7/FgilHfEbj5mWl9n5GN+J7gdU98i7X/+H3p6aWUOJd63y/0qHXA1mr/3t9BrVrAaNeAuO610vcfz2+736em0d4TEj9vC2t/sT7hfp85jLRvaNQ+M/dCxme+93ZgTaBeDTBr7TPuS3zm4z6gbh9Qtud+4nrkPX1kEPeeo9UEl8y9Xh6sC8g9ZLsGjPqsgNzDgd73xpqjZzdqjtbxaVV8Zo28l8C+n/VRT1XPpwdxHrsXOHntPtbw1PLp+V5gxGeHjvucj94J9/e4Dowzn3dvDwc9QyPVBvzG4fD7gRHeMew3DcfXCWM+3Os9gd8wbCdqYrFm0FMfkd8q7C7WxKJWEM+1t9xb7DcJZe4NYp4Q9wctrSP4zUG9e4R4/jB6aNbP6We7NvgtwXLXh1hnWI+4Thw2al4z/BYgt5rv93N0Qf4B+QfkH5B/QP4B+QfkH5B/QP4B+QfkH5B/QP4B+QfkH5B/QP4B+QfkH5B/kH/5B/mXf5B/+Qf5l3+Qf/kH+Zd/kH/5B/mXf5B/+Qf5l3+Qf/kH+Zd/kH9A/gH5B+QfkH9A/gH5B+QfkH9A/gH5B+QfkH9A/gH5B+QfkH9A/gH5B9Y+fubxM3/r/NPnawxHFwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYzfs+/Oy5U0997dUnnv3WlRjxz/H/OTLQr0c++KmzT/3CD2/9zN/99/cPG/Hv4r9xpKAvjz355ZePyv3DI/5bRwx6ud//3Plts78e7gOgfe96zwdOnfnSj+/smv/4M/FnHUEY477fPAD6cvqv/cblffMff9YRhHZ9/Od+++a++Y8/6whCu/bN/no4giD/gPwD8g/IPyD/gPwD073nfR898+jp5174yKe//lo8oxv/G8/o7tqTO2f+43uL73Hze46fIX4Wv1HYTuTmqDx++vxP39ylL3eu/Mc7BOJ7O+rrxM/kNwvHf+Yf93z+5vjYF75zbZt7gdr5j+8hvpdtvlb8bO4F4HAf/7nfvrFLNiNPJ10DauY//u5tr1cbPcU3/KbhHffPF/bJ50nXgFr53yf76xE/q984PHDc3HnKNaBG/qdkf13D8BuHA/Gunak5PeoaUDr/U7Pv/ULwdlPe0XHSNaBk/ktlP8ajH/2FF/3mIdb7fu1iiUwddg0olf+S2VcDgAf2eT/ntteAEvkvnf0Y8TP7zcNBvkpma/MaMPXr1Mj++uv6zcOBKe/pOu4akOFreK8YHC/64j59/o17pbOWbcTPqAcQ3mnfHqCWhrofvczZ41m39Sj1mfbEs//saq/Zj5+t1L3S5rFXS2DO+/R4tvWwfr3obS9R1+7xGlAi+3FsD3tGIn4X8Tsxr6Cmbft04llY14Cy2T/umWh7FlFb9Kvtds5/64prQJnsx7HUW8iS9/z7PJ8z+lyg1D3/Ps8XmQtQyr576JV61r3Fa0CpWt+u70SwdyGl7bN/dunn3Fq6BpTK/pTnIuN35sxlyXPw4L13v3ax1PfSwjWgVPZXBZ6L8owxS8w/H+6fLfn9ZL4GlMx+mNp77BkjStT+sj3rkvEaUDr7pZ5dcgYzVcZ3XWS6BpTO/mqP9VZ7l1DLU198/faU87BWLTrDNaBG9lcT1lz+Yt71xddvO3PHvm/f7BFf8lysWYte8hpQK/uriWsuJequNZ7tYJ563VE94qeffuXSPr/LEu/nqXkOLXENqJn9EjWXfWp/8ffGOVLz2Q7q2XYfmugln3sfvdp96XNeA2pmf1Xofai71hq3fb6gRF83Nc7/3XrE4/7ysSe//NIO15brmTMz1zVgjp9j6rGOP7/DtealXXu7XQNymfLejG3v66a+m2OuPS9qXgPmyP5q4l4o275j5Kh5oveYtGdqrWh9TT9ujl5ij465+tFqXAPmyn7t47x+f8PUv0N/cQ4lzpfNz+jj9qme+n6+OT8zSl4D5sp+mfusN+4d9bXjdzv13kJ/cS4l987YvLYf1rMzNVO7zEuzXAPmzP6qwHuQD/t+43dZ4h6x5rMd5Mn/Zm1g8xo/d126hNG+3811lvjdTZnjy//Y+d+sDcQa0VLr0qPkv1SfRfyuSszx5T+/UntnblMbiPf6nfnST+5m7AXuIf8len7jd1Ryju9dg7nFtb6lfTNKPw/cU/5r7DVUcx8T6RtnDtDq3net5L/GHoju/ce5B5j6jN6cY87307aS/xLP+852D/fF1297t0C+a8DUvtFe+udbzH8r7zeMc0z2zQVa6R1rJf811ufd848p1oCy3wvM9Ux5C/kvsa5a+zPfOwDaE+vJU9frWl87aiH/Wfc9jnPHM//ti/Mr2xrhXL3ALeQ/271anCue7+uvPji1v6R0P5H8H5irX2fb/iz1vX691RN+M8O5NsfzY9nzX/L5zYnPetw0xx/HwTNhy9YG5qgnZ8//0us1cQ7YL3hccf4tVRuI+97a517m/MfPvtS9f/zOreexrg0s2X/y8HPGvee/9nO52/RfmeOT6fPoz2tPT79yqfR5mSn/f16DffqVS0vWXK3nsSn2d4j3QmV59mz9nHFv+Z/zudxtnsGM3/nUfWFos/4f52LsFZBp3emwHuESn1VL5/+gBytvb2+cA3EuxDnhfX79iTWdeMd7vA+mhR7zQ/qErk1Zl1oq//E9LznHn3LdjXMlzhnrgS3f1097v3u+Z09237NoifzvspdOC8O+X+3V8nvK/cP3qrvsWTR3/vfZS6el64A1g/xaeofUlPrVtp9Jc+Q/vpcRjntcAyQsrzne+ZrrPSLH71lUO/+l9tJp7ZhLWs4630jn4cN7Fh11b1oj/+s5fq/3+lne3cBO68sXRjwXT9rPuHT+4+9ocR2l5PBscD5ZnunLMEfdXMculf+le3aTHeObEif/2eepJd6pPddeOvJPD/mP7yOeK1vX55d8zrjE/HypOf7mc7lxLOOYZvodS1wuS71DKt4FH++MiXP1uPXhJZ8zbqueefxzuXGM41jHMV9qz4e590RmuzXouc7P+P3H+zt3rQMfrJe18Z77Vp7Lfau/++X4s3NdX/UDjjUHiHuLqPmWej7krd5k9YqN++lSmXrr+a4Lte4H3fvnvgco8RkQ95Wbc/ha4nMr6/vJ55rj134P+rp2UGKuEOeWz/7c4vq/6zUgzsNt5vA1HPTStLV/aal3Hy5xrNe1g12vu3FOeT64DSft/xO/y/j3+8zhl/qeexmZ9tJZ1w7iezruM8P+P+1eB2IuGJ81MUrO4Wver7a0l/Euc6rs987r2sHm+SL3LCE+l3pYL4yfYa69zqAn2fYsspcOLDOPaWm90F46UKc2kHm90H65UF+2XmL75cL8tYEMvcT20oGl8r/8c7nr54z9RmCu+/9c794qvWcR8E7Z99IptWcR8EBre+nE92r9D6bP8ZfcLzfjfsYwgkz75c69ZxGUum+OHEW9LEYLe7z2upfOLnsWLWW9N/Tm+WIe02buY9/ck/Z8zrTH60nfc0fP/15L9vzvSyftBZ/pe+bka/iu981Rt4656qOnn3thmfd/9LNfbu39jKce6/gd77MXfJxT3v+R28H7v6bPmeNeNc7P93342XM1v9/R99I5as+isufEs+fid1liThXnlvXNvGqtkcX9X8nawVvv/7SXzsZ6YeH3f75aay5lD+C8n/1z1bPj/nGf2sGI++WW3s/4qDl8/Nm51kvcA+Sz1LMwcV+5Te1g5P1y99nP+KQ5fBzzpeZO9v9Iee+fZW+oG5u1g4P9v5Y5T0s8I7zUc8ZxzB7s/3Uwh88yZ7IHgPy3spdOmf0/7Vkk//LfyrlZcf9vx1j+U4r3z4x8Tm7ul7upVP431iyH3rMohncd5RN14JH3yz2q9lg6/6uNPYtG3c9YL6A1gCxz/JPOxRr5f/t65ljHPN5pLml59bh3zpS9dGrmf7P3YoTjbt6fX9yb9lqn2mcvnTnyv1kb6HVOEOeUdxm0460e226uA/vulztn/lcd7mcc55B+v7brgvG5FPPUFuvWU/eenTv/m8e9xf2M4xyJcyXT3tCUs97j9aQ9n3vZS2ep/G/eh2W+7q73gm9hb2jqzBPifjVL/ar0XjpL538tfqYs19u4p4/fuft6NkX/zJLP6NTYLzdL/lcJ9jOO3+1hPVJYM1jyudya++Vmyv/mHGzJ2qw9i1hb8rncuB+u/XmUMf9vv99aZk5w0nPG9H+vv/S7t+boI8+c/9Vbexkv/Q4yc4Kx6v9ZniOfo96cPf9xDOxZxBxz/Ex76cR97xw/d/b8h0zrsPYs6k/GvXRizVn+D2TrE7KfcR8y75e7ax9/z/nP+u4G+xm3qYX9cueaa7aQ/+zvbrD/Tzta2Esn+mHnOh4t5D+08GyG9cLc9b1W9tSY8/3RreS/lfeIxL2A+mC+7Le0Z+6c682t5D+OSUt7GbsGZLrnb+t58znPnVbyX+Jd5XO/j0Hycnz2t7SvTjxnOOfxaSX/q8be3RbnnPQtL9bR5nwud+p64tzvj2wp/1OfDYz78jmfM55rDZdl7/3Xz+WWWKeaez25pfyX2MM1fkdz7VlkDtB3/h/eS6fEvcbcx2e073fzM7n2c8by32f+j9pLZ+pnylw9vw++3+nvNIivMef3PDWvh62tHjzrWb6/QP6XV/L5sfVeOkf9XVPrjHPuG1XyfSZzXgOm9gJHfea4z4qStQHvC8yhxLX9pL10Slxn5jpfarzLaK5rQO3jXGrPojl7OKn3mbHt+92nfi7N9bxvzfeYzXUNmPoZvc191tT9IewBmsuu1/S4fu+yfjP1GdU5en7neIfhHNeAOess++xnPGf/NuXPm3320sm+Vjzn+0trXwPmXmfZZc8i2c/tqPu6uKeMdfx9nuMstS7dQ/bnuAYs1WcRf2+cI4fNP+wD1pb4Xcbvaz2mfK2pa4w1a0VLvre85jVgak136trc5rnj2f+xTX22sFbP75LZr30NKNEL7MylhIzP+2bIfs1rQInngZ25TFXiudTSz/tmyn6ta0DG486Y9cSpzxD0nv1a14CpzwOr1zHV1H60kj3imbNf4xowte6qP5cSptSiS52DLWS/9DVgyrVXfy6l7FuLLnXv31L2S18D9u3Rnfs9K/Qr1n/36UkvMf9sMfslrwH71F/id2XNnpJ2XY8q0SfacvZLXgN2fR7Afr7UsG1feolnw3rIfslrwLbPX3onH7XnAvF5VLNHvKfsl54LlH62A/YRvSU1esR7zH7pmuDDz3bo86EHWffBLTm8NwMO/0xraR+TKftmuE+Ht6uxd2mJ/XRq7MkTP6vfODyoJdTIfqlnaGpcA8zZ4UCJ9wsdlv1Vof0/alwDPJsDB0ruYbKZ/VXB/X9KXwPUAeFAqT1MH87+qvD+XyWvAXr04ECJPS8Oy/6qwv5/pa4Bns2FB6bseXFU9leV9v+ceg2Yay8UaMW+vT/HZX9Vcf/fKdcAc394p12fdT8p+6vK+3/vcw0o/T406EX0xW2bp9jjaps19Nrv0I3vYdu90eJn0/sHxztuPTDmzrvUzud6h3asYRxXwyj5HkQY4V4gemQiN/G8cfzvPs+6zb2P3mHfs898WIY9NED+5R/kX/5B/uUf5F/+Qf7lH+Rf/qEf++6fpVcX2rfv3oX20IP2TXm3iL10oG3Rk7vP/uXxZ7yjE9q3z/tFvZ8HxpwHuO+H/sRn+nHvF4h/53Mf+p8PxDu44hndGPHP3scPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQ1yfOnDnz6muvvfYfb9269Wf379+//eabb/7bGzdufO/SpUvx7xwh6M9jp06d+sm1a9ci88eNf3nlypX4bx0x6Oczf/15v834L3fu3PkbZ8+edeSg/c/9XbK/HvFn3AdA2+J+ftfsb84FHEFo09978cUX983+esTXcCShvfv+qO1PzX98DfMAaEus6U3N/nrE13JEoQ2/ceHChVLZX4/4mo4s5BbrdiXu+w+bB1gThNz2WevbZU3QEYacXr148WKt7K9H/B2ONOTyxfPnz9fO/nrE3+WIQw6xPhc9u3PlP/4ua4KQw5QeP72B0K4SPX56A6HN+/4aa316AyG/kj1+egOhHTV6/PQGQn61evz0BkJ+NXv89AZCXnP0+OkNhHzm7PHTGwh5zN3jpzcQ8liix09vICxvyR4/vYGw7H1/prU+vYEwnww9fnoDYX6Zevz0BsJ8svX46Q2E+WTs8dMbCPVl7vHTGwj1tNDjpzcQymulx09vIJTXUo+f3kAop8UeP72BUOa+v/Ra3/+4d+/ef7179+7UrxNfI76W3kCoo0aPX/Td/P7Nmzenfp34GjX6kPQGQp0ev9+7fv16fO1S+S/1tfQGwgM1evziXn19b10y//E1a8wD9AYyqho9fpu1tZL5r1Wj1BvIiGr0+H3v8uXLm39H6fyHf3X16lW9gbC/Gj1+Uad/uKZeI//xd5RYV9AbyIhq9fgdNo+ukf9a1y+9gYygRo/fUffPtfJfa/6iN5Ce1aif/afbt28f9ffVzH+Iv1tvIGx3319jre8TZ86cWSr/MefQGwgnq9Xjd9zfWTv/q0r9S3oD6UnNHr+l87/SGwir4+6Ra/b4Zci/3kA4XO0evwz5X+kNhHeYo8cvS/5XegPhL8zV45cp/3oDYd4ev0z5X+kNhFl7/LLlf6U3kIHN3eOXMf8rvYEMet8/d49f1vzrDWQ0S/T4Zc3/Sm8gA1mqxy9z/ld6AxnAkj1+2fOvN5DeLdnjlz3/K72BdGzpHr8W8r/SG0iHMvT4tZJ/vYH0JEuPXyv5X+kNpCNZevxayv9KbyAdyNTj11r+V3oDafy+P1OPX4v51xtIq7L1+LWY/5XeQBqUscev1fyv9AbSkKw9fi3nX28grcja49dy/ld6A2lA5h6/1vO/0htIYtl7/HrIv95AMmqhx6+H/K/0BpJQCz1+veR/pTeQRFrp8esp/yu9gSS572+lx6+3/OsNZGkt9fj1lv+V3kAW1FqPX4/5X+kNpKP7/qXuPVvOf63eQPMAjlKj/rxk7anl/NeqweoL4iilP/vn6PHrOf+rCr2B8Tt2pvOwqM232OPXe/5r9AbOvQ5DfqX7zzI8g9ZD/mv8bvQFI//yD2uR1956z3u5/y/9DIb7fw5Ter1J/W+60s9gxO/Ymc5hrP9Z/2NcvfWctN7/01MvFm2o0f/7k2vXrsn/bnp5BoP29NJ77vmfXOsYjD0P8PzvyVp8zzL96eG9tC3mv8X3LNOn1t9L6/1f9+/H79CZzL7zgBrvpfX+z3dq+T3L9Kvl99K29P7vGu9Z1udL1vtS+3880Pp7lulfi++lHXX/r7nfs0z/WnwvbQv7f9ZY67P/JzW01huYPf96/GhNS72BmfOvx48WtdQbmDX/evxoWSu9gVnzr8eP1rXQG5gx/3r86GUekL03MFv+9fjRk+y9gZnyr8ePHmXuDcyUfz1+9Cprb2CW/Ovxo2dZewMz5F+PHyPI2BuYIf96/BhFtt7ApfOvx4+RZOsNXDL/evwYUabewCXzr8ePUWXpDVwq/3r8GH0ekKE3cIn86/GDHL2Bc+dfjx/UvQ/epTdw7vzr8YO3W7I3cM786/GDd1qyN3Cu/Ovxg6Mt1Rs4V/71+EH9LO6akTnyr8cPTrZEb2Dt/Ovxg+3N3RtYO/96/GA3c/YG1sy/Hj/Ybx4wV29grfzr8YP9zdUbWCP/evxgujl6A2vkX48flFG7N7B0/vX4QTm1ewNL5l+PH5RXszewZP71+EEdtXoDS+Vfjx/UU6s3sESdPr6GHj+oq0ZtLevQ4wfvVKM3MNvQ4wdHzwNq9AZmGXr84Hg1egOzDD1+cLIavYFLDz1+sL0avYFLDT1+sJsavYFLDD1+sJ8afTdzDz1+sL8avYFzDT1+ME2N3sC57vut9cF0LfYG6vGDclrqDdTjB+XnAS30Burxgzpa6A3U4wf1ZO4N1OMH9WXsDdTjB/PI1huoxw/mlak3UI8fzC9Db6AeP1jG0r2BevxgWUv2Burxg+Ut0Ruoxw/yzAPm7A3U4we5zNkbqMcP8pmjN1CPH+RVszdQjx/kVqs3UI8ftKFGb6AeP2hHyd5APX7QllK9gXr8oE0legP1+EG7pvQG6vGD9ucB+6wJxp9x3w/t23VNMLL/iTNnzjhy0M99wDZzgd+7fv26z33oU3yuf+/y5cuxpre+J4h/jr5en/kAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACwm3e/55Ezjz3+sdeyjQ889vjLGY9XxmMVw5nMPh55/wfPf/yzf/N+tnH6E0/fzHi8Mh6rGM5k5F/+Qf7lH+Rf/kH+5R/kX/5B/uUf5F/+kX/5l3/kX/7lH/mXf/lH/uVf/pF/+Zd/5F/+5R/5l3/5R/7lX/6Rf/mXf+Rf/uUf+Zd/+Uf+5V/+kX/5l3/kX/7lH/mXf/lH/uVf/pF/+Zd/5F/+5R/5l3/5R/7lX/6Rf/mXf+Rf/uUf+Zd/+Uf+5V/+kX/5l3/kX/5B/uUf5F/+Qf7lHw737vc8cuaxxz92Mdv4yx//7H8+/Ymnb2Qbjz/5mevZjtWHn3jqJxmP1anTn7wsYewjPv8zfs5G3tzDtX0Ph/zLv/wj//Iv/8i//Ms/8i//8o/8y7/8I//yL//Iv/zLP/Iv//KP/Mu//CP/8i//yL/8yz/yL//yj/zLv/wj//IP8i//IP/yD/Iv/yD/8g/yL/8g//IP8i//yL/8yz/yL//yj/zLv/wj//Iv/8i//Ms/8i//8o/8y7/8I//yL//Iv/zLP/Iv//KP/Mu//CP/8i//yL/8yz/yL//yP6a/9K53n3rk/R88l2088dQzf5rxnP7IXzlzJduxevTDT7wq//T02fHRp/76n8b3lm1kPFYxMh6r9z7y/rMSJv89fXZkzb8zGfmXf5B/+Qf5l3+Qf/kH+Zd/kH/5B/mXf+Rf/uUf+Zd/+Uf+5V/+kX/5l3/kX/7lH/mXf/lH/uVf/pF/+Zd/5F/+5R/5l3/5R/7lX/6Rf/mXf+Rf/uUf+Zd/+Uf+5V/+kX/5l3/kX/7lH/mXf/lH/uVf/pF/+Zd/5F/+5R/5l3/5R/7lX/6Rf/mXf+Rf/uUf+Zd/kH/5B/mXfzjeex95/9nIWrZx6vQnL2c8XhmPVdZrJQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA05w9+/mz58596Vy2sdTxyHgs4nfkTKWG8+f/9vn79//f/Wzj5Zf/yctLHI+LF797MePxcA1gpHP+zTf/95tLnfM3b/7xTceDkWQ852/d+m+3Tp06dWruYxF/5717/+detuNx587/vLPE8aB/Wc/5K1d+fMW8aPlrImoBagE5xrVrv3/N2YpawJjzoiXvi1ALUAvIMS5c+OYFZytqAWPOi5acG6EWoBagNwC1ALUAvQGoBagF6A1ALUAtQG8AagFqAXoDUAtQC9AbgFqAWoDeANQC1AL0BqAWoBagNwC1ALUAvQGoBagF6A1ALUAtQG8AagFqAXoDUAtQC9AbgFqAWoDeANQC1AL0BqAWoBagNwC1ALUAvQGoBagF6A1ALUAtQG8AagFqAXoDUAtQC9AbgHNeLUBvAM55tQC9AagFmBfpDUAtwLxIbwBqAWoBegNQC1AL0BuAWoBagN4A1AJGrwXoDUAtYOxagN4A1ALGrgXoDUAtYOxagN4A1ALGrgXoDUAtYOxagN4A1ALGrgXoDUAtYOxagN4A1ALGrQXoDUAtYOxagN4A1ALGrgXoDUAtYOxagN4A1ALGrgXoDUAtYOxagN4A1ALGrgXoDUAtYOxagN4A1ALGrQXoDUAtYOxagN4A1ALGrgXoDUAtYOxagN4A1ALGrgXoDUAtYOxagN4A1ALGrgXoDWBK/uM+Mts5ffXqT67K/3bj9u3/flv+2ceNG390w/mc+1p43Lh793/dlX16qf/FXGSpmlbGa2HWY0XbrP/lvxZa/8Oc35xf/w/m/Ob8+n8x5x97zr/UPRLm/Ob8y47r1//ddWcx5vzjzfmt8WPOP+ac3xo/5vxjzvmt8WPOP+6cX/Yx5x9zzm+NH3P+Mef81vgx5x9zzm+NH3P+Mef81vgx5x9zzm+NH3P+Mef81vgx5x9zzm+NH3P+cef8so85/5hzfmv8mPOPOee3xo85/5hzfmv8mPOPOee3xo85/5hzfmv8mPOPOee3xo85/5hzfmv8mPOPO+eXfcz5x5zzW+PHnH/MOb81fsz5x5zzW+PHnH/MOb81fsz5x5zzW+PHnH/MOb81fsz5x5zzW+PHnH/cOb/sY84/5pzfGj/m/GPO+a3xY84/5pzfGj/m/GPO+a3xY84/5pzfGj/m/GPO+a3xY84/5pzfGj/m/OPO+WUfc/4x5/zW+DHnH3POb40fc/4x5/zW+DHnH3POb40fc/4x5/zW+DHnH3POb40fc/4x5/zW+DHnH3fOL/uY848557fGjzn/mHN+a/yY848557fGjzn/mHN+a/yY8495LbTGjzn/mNdCa/yY8495LbTGjzn/uHN+2aeGOK/iGpBtLHk9zDZkHwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA2MepD33g1LlfevbcerzwK8+98Nq3v/7acSP+m/V/H3/eUYS8zjz10TPrXF/6nVcu3fjD79+4dfOHt+7/3z+4X2q8+Wf/5s34uld+95tX4u+Ja0P8vY4+zP95Hhm89sa3r9259aM7JXO+z4jrwvqa4H4Byjr7s586G/kq/Zlea8T3GfchcT3w24Pdxf183Gtn+HyfOm+InyN+HvcGcPznfGQlMtNy5k+6Fpz/0rPn/bbhYD7/6m8+/2rrn/O7jvh5Y06jhsiI4ryPz8KRMn/UiOMQ9z7OCnoX975Rt5f7w9cRzA3oNfdxfsv5dusHrgP0UtOTe/cDjFfXizVwOZ4+Lv+LVy47o2hF1PN7XcObc9z+kx/efvkff/llfQO0cq/fSo9e1nHvzk/vXf3X37pqPYCWxFq2/O4/7t7+8V2f9bQm1vF95k/PvTMJ83y5hxZq+3p49p/fX/jG1y44i1DjG2tcf+M7183vaVX0orjf3+9eXx8PLYu5qizvfq9/8Ttfv+jsoWWe09uvd8caPrI/3oj+HfN8ZH+8+/0Xn3/uRWcOLYvPLtnf/X7fu3zoIfvW93YbN//D92+636cH+np2n+s7azDfH2/o46MX8Y4Jmd5+6N2nF3p7ZJ8xxXqVTMs+44n1Kv38ss+YrPOp8zMmtf7dntt1xqDeN2Zfn94ezPnH7Of3DB89sRfP9sOzPPQk+tXk2p47uO83jn9flzk/7vvHHN7VR0/U+933M6a4j71z60d3ZHu7er/7fnoS75+Vbf29qPkZx9f8nDH0JHrWZdtaP2N+9sv19u/vc8bgs996H/jsN+8Hn/1q/tCSWL9W899+vd8ZQ0+s928/7M1Lb3z2bz/s10VPvMt3t/f6OGPoSbynTrbt3cN4rPm592dc3u3j3p9xecbXM/649zc864N7f+Po4R0f9CSeX5Nrc3/GE59lcm3uz5i829PzPozLs36e9Wdc1v12G84YzP097wut87yP9/wxLs/6yz/jsu7vfR+MS6blnzHp+Zd/xhXr2DLtuR/G5JkfvT+MS+1f/hmX2r/8I/+G/DMe7/lX/2Nc8mz9D/k35J+x6P3x7h/GpffH8z/IvyH/yL/h/T/Iv2HfP+Tf0AOE/BvWAJF/48GI96U7g5D/MUe8L90ZhPyrAUKr5NgeYMi/oQaA/BtqAIzj7u0f35Xl/cfZn/3UWWcRrfL+H88CMi77fpsDMC7v/zUHYFz2/rUOwLj0AE0f8Q7VUx/6wClnEy2S4ekj9lFyJtEia4DqgIzr+hvfuS7D+oEZkz1A3QOgBmi4B0AN0HAPwFj0AVsLYFz6APUDMK7oYZXdcuPaG9++5qyiJffu/PSe7NonnDF5FrB8LdA8gFZ4Fsg8gHHFZ5XMWg9gXHqBvSMAcwDDmiDWAYxy49bNH95yDSC7eKelvLoGMKbY10pW640rv/vNK84yMvM8gGsA44rnWOXUXIBxeS+YawDuAYz6fcL6A3AP4N1BzjjcA4xdFzQfIIs4F/UDzT8fiHcyOvtwDzD2s4PuBcjg9p/88LZMLvPcwKu/+fyrzkCW5B3hy88JXvv2119r8X4gvmf3Me3zbHCO+4EWrgPx/b30j86/FHOY6CWVnvZ5LiBffeCFX3nuhUznSHw/8X1tfp9x3khPH7wnPOc9QawbRvbmvi8490vPnov7kRt/+P0bh31vcb5IjVqgMW9P8aXfeeVSXA9K9hVG1uNrHpf3zRG9Y+b9/bFXQJv1w8hsZHdzRJ4j1zFinWHz38U1JP5M/Nl9/k49DOYBxpgj3iEjJeYBxngjzgvpGGM9QG+wsTnifFDvH4f3BRueYVQLcO4bsX+cNIxJb+DYQ4/f2GKd17tCxhzW+Vn3BagHjlfv8+4yXAPGHHp8OOwaIBtq/YzLO4NkH9cAWZF9XAMM2cc1wJB9rAsYba3xyT6uAdb3YYp4Nsxzw+08xyv7lBa9ovGsiIzlHfE8h55eavLcoHf3MLZ4f4CaQJ65fvw+nJXMPR/w/PDyz+96bw9LuvCNr11wLzD/8I5+soh6s/UB9X3cC7gXqDfPj+PrLCN7XcA6oXU9xhbvmIj6lPxOq+95Vwctix507xjc/d181vRwHRgv957ZoffrgLWCd97nyz0jiTWs0euEUdczv2dkUdeOda1R5gbxc8bPq28P3nlPEM+x9HYtiLX7uNfRtwNjXAuixhHfv8zDNHGvHPWx+AzNej2I7yu+v/g+3dtD3etBrI/HMzBRO5/7mhB/X/y98ffH9yHvsLyopcfnb+RyfW3Y5/oQ8/X1n417+Pha8XXV6gEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIDefOC9j5+J4UjAeJ554vmLMRwJGM9Xn/nBnRiOBIzl9KNPn//7n//R/Rjxz44IjOPnP/nrV9f5j392RGAM733X+0/96rOvv7nOf/xz/H+ODPTvr37kF19eZ3894v9zZKB/v/yZCzcezn/8f44M9C3W+x/O/nroBYC+xXr/UfnXCwB9i/X+o/KvFwD6tbnmf9TQCwB92lzzP2roBYD+PLzmf9TQCwD9OWzN/6ihFwD6ctia/1FDLwD047g1f70A0Lfj1vz1AkDfjlvz1wsA/dpmzV8vAPRpmzV/vQDQn23X/PUCQH92WfPXCwB92WXNXy8A9GOfNX+9ANCHfdb89QJAH/ZZ89cLAO2bsuavFwDaNmXNXy8AtGvqmr9eAGhXiTV/vQDQphJr/noBoD0l1/z1AkBbSq756wWAtpRc89cLAO2oseavFwDaUGPNXy8A5FdrzV8vAORXc81fLwDkVnPNXy8A5DXHmr9eAMhpjjV/vQCQ0xxr/noBIJ851/z1AkAuc6756wWAPOZe89cLAHksseavFwByWGLNXy8ALG/JNX+9ALCsJdf89QLAspZc89cLAMvJsOavFwCWkWHNXy8AzC/Lmr9eAJhfpjV/vQAwr0xr/noBYD4Z1/z1AsA8Mq756wWAeWRc89cLAPVlXvPXCwBlxRra6Uc/e+7JD33hhWeeeP61Fup+h9UB43uPnyF+FuuCcHi+P//kP7gUefnK09+91VrOdx3xM8bPGj+z6wPybbg+IN+G6wPybbg+IN+G6wPybbg+IN+G6wPh1Ps+efZXP/f6PeejkeK558+9fi/OScmcTzxj8pWnv3vb+WcsfD9w2/NOy80DfvHMN647D40lRpx77vuX94Un/+Fl56Mx54hzTvLyaOHdOEYfwzuO1AUNdT7UBQ11PtQFDXU+1AUNdT7UBQ11PtQFDXU+1AUNdT7UBQ11PtQFDXU+1AUNdT7UBQ11PtQFDXU+1AUNdT7UBQ11PtQFDXU+1AUNdT7UBQ11PtQFDXU+1AUNdT7UBQ11PtQF1flAXVCdD9QF1flAXVCdD9QF1flAXVCdD9QF1flAXVCdD9QF1flAXVCdD9QF1flAXVCdD3avC371mX9+V663G3Gs1PnoyVef+cEd2d42/z+444yhpzqAXO82zPvpxc+c/jsXZHq3EcfMmUMPfvkzv3VTpncbccycOfRQ+5Pn/YYaIK178kNfeFGW9xtx7JxBtOznP/nrV2V5vxHHzhlEy6z7WQdkTNb9rAMyLut+1gEZl3U/64CMybqfdUDGZd3POiDjsu5nHZBxWfezDsiYrPtZB2Rc1v2sAzIu637WARmTdT/rgIzLup91QMZl3c86IOOy7mcdkDG1tO4Xe2s888TzF2O0tEeJdUCyamXdL+6jN2tp8c+tzFusA5JV9nW/+P6O+/yMf9fCz+BMI5vM636xn84utfP4bzPvV2QdkGwyrvut5/j7/kxZawPWAckm2/z54Tn+lPuajD+bM45Msqz7nTTH31em2oB1QDLJsO636xx/yjwnQ23AOiBZLLnuN3WO32ptwDogWSx1X1xqjt9ibcA6IBksse5Xa47fWm3AOiBLm3Pdb645fiu1AeuALG2O+9+l5vjZawPWAVla7XW/pef4mWsD1gFZet47yhw/a23AOiBLqbHul32On602YB2QpZT8XGttjp+lNmAdkKXmt6PP8bPUBqwDssT9rDl+jtqAdUDmNuXzq9c5/lK1AeuAzG2fdb9R5vhz1wasAzL3fas5fq7agHVA5rLLut/oc/y5agPWAZnLNuelOf68tQHrgMx1f2qOn7M2YH7FHJ9H5vg5awPut6jtsPPPHD9HbcA6ILVtrvuZ4+eqDVgHpPbnjjl+7tqA+zBqiTUmc/zctQHrgNQ8xxwFvyMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgN/8fqaXAzQAASAA="
