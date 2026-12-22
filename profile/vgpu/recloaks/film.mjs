import { renderer } from "./src/node.mjs"
import { period } from "./src/scene.mjs"
import { spawn } from "node:child_process"
import { once } from "node:events"
import { mkdirSync } from "node:fs"
mkdirSync("rendered", { recursive: true })
const gif = process.argv.includes("--gif")
const side = gif ? 1440 : 1800,
  fps = gif ? 20 : 50
const output = gif
  ? [
      "-filter_complex",
      "scale=660:660:flags=lanczos,split[a][b];[a]palettegen=stats_mode=full:reserve_transparent=1[pal];[b][pal]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle",
      "-loop",
      "0",
      "rendered/Recloaks-Grid.gif",
    ]
  : [
      "-vf",
      "scale=1440:1440:out_color_matrix=bt709:out_range=tv:flags=lanczos,format=yuv420p",
      "-colorspace",
      "bt709",
      "-color_primaries",
      "bt709",
      "-color_trc",
      "bt709",
      "-c:v",
      "libx264",
      "-crf",
      "14",
      "-movflags",
      "+faststart",
      "rendered/Recloaks-Grid.mp4",
    ]
const gpu = await renderer(side)
const encode = spawn(
  "ffmpeg",
  [
    "-loglevel",
    "error",
    "-y",
    "-f",
    "rawvideo",
    "-probesize",
    "32",
    "-analyzeduration",
    "0",
    "-pixel_format",
    "rgba",
    "-video_size",
    side + "x" + side,
    "-framerate",
    String(fps),
    "-i",
    "-",
    ...output,
  ],
  { stdio: ["pipe", "inherit", "inherit"] },
)
const done = once(encode, "close")
for (let i = 0; i < fps * period; i++) {
  const rgba = await gpu.image({ time: i / fps })
  if (i % 100 === 0) console.log("Frame " + i)
  if (!encode.stdin.write(rgba)) await once(encode.stdin, "drain")
}
encode.stdin.end()
const [error] = await done
await gpu.dispose()
if (error) throw Error("Export failed")
