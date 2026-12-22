// From this directory, run node render.mjs [cloak ...].
import { spawn } from "node:child_process"
import { once } from "node:events"
import { readFileSync, mkdirSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { createTimeline } from "animejs"
import { effect, frame, init, sampler, target, texture } from "vgpu/node"
import { prepareShader } from "@vgpu/wgsl/prepare"
import { chromium } from "playwright"
import { basins } from "./basins.mjs"

const dir = dirname(fileURLToPath(import.meta.url))
const read = (file) => readFileSync(join(dir, file), "utf8")
const contact = process.argv.includes("--proof")
const out = join(dir, "rendered")
const names = process.argv.slice(2).filter((s) => s !== "--proof")
const films = JSON.parse(read("films.json")).filter(
  (film) => !names.length || names.includes(film.id),
)
const [width, height] = contact ? [640, 360] : [1280, 720]
const fps = 30

// Typeset the end cards in the same face as the site. Store alpha only.
async function wordmark(page, name) {
  const bytes = await page.evaluate((word) => {
    const c = new OffscreenCanvas(2048, 384)
    const ctx = c.getContext("2d")
    ctx.font = "260px Geist"
    ctx.textAlign = "center"
    ctx.letterSpacing = "-11px"
    ctx.fillText(word, 1024, 272, 1980)
    const alpha = ctx.getImageData(0, 0, c.width, c.height).data.filter((_, i) => i % 4 === 3)
    let mask = ""
    for (let i = 0; i < alpha.length; i += 8192)
      mask += String.fromCharCode(...alpha.subarray(i, i + 8192))
    return btoa(mask)
  }, name)
  return Buffer.from(bytes, "base64")
}

// Play the same cut sheet at exact frame times, independent of rendering speed.
function edit() {
  const shot = { time: 0, open: 0, wide: 0, resolve: 0, card: 0 }
  const timeline = createTimeline({ autoplay: false })
    .add(shot, { open: 1, duration: 3000, ease: "outCubic" }, 0)
    .add(shot, { wide: 1, duration: 1700, ease: "inOutQuint" }, 2360)
    .add(shot, { resolve: 1, duration: 2300, ease: "inOutCubic" }, 6430)
    .add(shot, { card: 1, duration: 1050, ease: "inOutCubic" }, 9350)
  return (time) => {
    timeline.seek(time * 1000)
    shot.time = time
    return shot
  }
}

mkdirSync(out, { recursive: true })
const gpu = await init()
const screen = target(gpu, { size: [width, height], format: "rgba8unorm" })
const letters = texture(gpu, {
  kind: "2d",
  size: [2048, 384],
  format: "r8unorm",
  usage: ["copy_dst", "texture_binding"],
})
const filter = sampler(gpu, { minFilter: "linear", magFilter: "linear" })
const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  const face = readFileSync(join(dir, "fonts/GeistSerif-Regular.woff2"))
  await page.evaluate(async (data) => {
    const font = new FontFace("Geist", "url(data:font/woff2;base64," + data + ")")
    document.fonts.add(await font.load())
  }, face.toString("base64"))

  async function study(film) {
    const src = [read("studio.wgsl"), read(film.id + ".wgsl"), read("finish.wgsl")].join("\n")
    const shotAt = edit()
    const shader = prepareShader(src, film.id + ".wgsl")
    if (shader.version !== 2) throw new Error("Expected a v2 shader")
    gpu.gpu.queue.writeTexture(
      { texture: letters.gpu },
      await wordmark(page, film.name),
      { bytesPerRow: 2048, rowsPerImage: 384 },
      { width: 2048, height: 384 },
    )
    const pass = effect(gpu, shader, { set: { shot: shotAt(0), letters, letterFilter: filter } })
    await pass.compile(screen)

    return {
      paint(time) {
        pass.set({ shot: shotAt(time) })
        frame(gpu, (current) => current.pass(screen, pass))
      },
      dispose: () => pass.dispose(),
    }
  }

  for (const film of films) {
    const scene =
      film.id === "basins" ? await basins({ gpu, page, screen, read }) : await study(film)
    const seconds = film.seconds ?? 12
    const dest = join(out, film.id)
    const encoding = scene.encoding ?? [
      "-crf",
      "22",
      "-preset",
      "medium",
      "-maxrate",
      "3000k",
      "-bufsize",
      "4200k",
    ]
    const args = contact
      ? ["-vf", "tile=3x2", "-frames:v", "1", "-q:v", "2", dest + ".jpg"]
      : [
          "-c:v",
          "libx264",
          "-pix_fmt",
          "yuv420p",
          ...encoding,
          "-g",
          String(fps),
          "-movflags",
          "+faststart",
          dest + ".mp4",
        ]
    const encoder = spawn(
      "ffmpeg",
      [
        "-loglevel",
        "error",
        "-y",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "rgba",
        "-s",
        width + "x" + height,
        "-r",
        String(fps),
        "-i",
        "-",
        ...args,
      ],
      { stdio: ["pipe", "ignore", "inherit"] },
    )
    const done = once(encoder, "close")
    const samples = contact
      ? (scene.samples ?? [0.35, 2.3, film.poster, 7.65, 9.2, 10.9])
      : Array.from({ length: fps * seconds }, (_, i) => i / fps)
    for (const time of samples) {
      scene.paint(time)
      const pixels = await screen.color.read({ mipLevel: 0, region: "all" })
      if (!encoder.stdin.write(pixels)) await once(encoder.stdin, "drain")
    }
    encoder.stdin.end()
    if ((await done)[0] !== 0) throw new Error("Could not encode " + film.id)
    scene.dispose()
    console.log(dest)
  }
} finally {
  await browser.close()
  gpu.dispose()
}
