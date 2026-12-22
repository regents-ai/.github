import { grid } from "./grid.mjs"

const fill = (d, c = "#fffff3") => '<path fill="' + c + '" d="' + d + '"/>'
const stroke = (d, c = "#fffdf3", w = 2.7) =>
  '<path fill="none" stroke="' +
  c +
  '" stroke-linejoin="round" stroke-linecap="round" stroke-width="' +
  w +
  '" d="' +
  d +
  '"/>'
const marks = {
  sunrise: fill("M-10 2A10 10 0 0 1 10 2ZM-10 4H10V6H-10ZM-7 8H7V10H-7Z", "#91302a"),
  rays: stroke(
    "M0-10V-5M7-7L4-4M10 0H5M7 7L4 4M0 10V5M-7 7L-4 4M-10 0H-5M-7-7L-4-4",
    "#fff0a1",
    2.4,
  ),
  plane: fill("M-12-1L11-10L5 11L-2 5L7-6L-5 3Z") + fill("M-4 4L-4 10L0 7Z", "#6fffe8"),
  slip: stroke("M-10 0L0-7M-8 7L9-5M1 9L9 3", "#a4fff8", 2.6),
  wave:
    fill("M-12 6C-3 6-5-10 6-9Q11-9 12-3C5-7 2 8 12 5C6 11-5 10-12 6Z", "#cafffa") +
    fill("M-11 4Q-9-6 0-9Q-6-5-6 1Z", "#55ede8"),
  prongs: stroke("M0 10V-9M-8-7L-6 1L0 4L6 1L8-7", "#0059b2", 2.9),
  flame: fill(
    "M-3 11C-14 6-7-5-6-5Q-6 0-4-1Q1-6-2-12Q6-9 6-2L9-4Q13 8 3 11Q6 7 1 2Q-4 5-3 11Z",
    "#ffe5a9",
  ),
  cinders: fill("M-10 5L-6-6L-4 2L-7 9ZM-2 1L4-11L4-1L0 7ZM5 6L11-2L10 5L7 10Z", "#ff9751"),
  crown: grid
    .map(
      ([x, y]) =>
        '<rect x="' +
        (x * 0.131 - 2.02) +
        '" y="' +
        (y * 0.131 - 2.02) +
        '" width="4.04" height="4.04" rx=".42" fill="#ffd364"/>',
    )
    .join(""),
  jewel: fill("M-11-3L-6-8H6L11-3L0 10ZM-5-2L0 4L5-2Z", "#59412d"),
  clover: [0, 90, 180, 270]
    .map(
      (a) =>
        '<g transform="rotate(' +
        a +
        ')">' +
        fill("M0-1C-10-8-4-14 0-10C4-14 10-8 0-1Z", "#ceff83") +
        "</g>",
    )
    .join(""),
  sprig: fill("M-1 10V3Q-10 3-10-6Q-1-6 0 1Q1-9 10-10Q10 0 2 2V10Z", "#d4ff97"),
  ice: [0, 60, 120, 180, 240, 300]
    .map(
      (a) =>
        '<g transform="rotate(' +
        a +
        ')">' +
        stroke("M0 0V-11M-3-9L0-6L3-9", "#2444ad", 2.1) +
        "</g>",
    )
    .join(""),
  crystal: stroke("M0-10L7 0L0 10L-7 0ZM0-10V10", "#deffff", 2.3),
  racing: Array.from({ length: 12 }, (_, n) =>
    n % 2 === Math.floor(n / 4) % 2
      ? '<rect x="' +
        ((n % 4) * 5 - 10) +
        '" y="' +
        (Math.floor(n / 4) * 5 - 7.5) +
        '" width="5.05" height="5.05" fill="#1b2532"/>'
      : "",
  ).join(""),
  turbo: fill("M-11-8H-6L0 0L-6 8H-11L-5 0ZM-2-8H3L10 0L3 8H-2L4 0Z"),
  moon: fill("M6-10A11 11 0 1 0 10 5C0 9-5-6 6-10Z", "#ffedac"),
  star: fill("M0-11L3-3L11-2L5 3L7 10L0 6L-7 10L-5 3L-11-2L-3-3Z", "#522e96"),
}
const placement = [
  { 4: "sunrise", 9: "rays" },
  { 4: "plane", 10: "slip" },
  { 4: "wave", 10: "prongs" },
  { 4: "flame", 9: "cinders" },
  { 4: "crown", 9: "jewel", 10: "jewel" },
  { 4: "clover", 10: "sprig" },
  { 4: "ice", 9: "crystal" },
  { 4: "racing", 9: "turbo" },
  { 4: "moon", 10: "star" },
]
export const icons = Object.keys(marks)
export const sigil = (id, j) => icons.indexOf(placement[id][j]) + 1
export const svg = icons.map(
  (key) =>
    '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="-17 -17 34 34">' +
    marks[key] +
    "</svg>",
)
