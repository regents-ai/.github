// Each entry pairs a film with its first frame in this cut. The originals run at 30 fps.
import { execFileSync } from "node:child_process"
import { mkdirSync } from "node:fs"

const shots = [
  ["autolaunch", 78],
  ["cloak", 193],
  ["protocol", 192],
  ["keyfleet", 172],
  ["mobile", 143],
  ["patchbay", 179],
  ["siwa", 72],
  ["techtree", 80],
  ["basins", 363],
  ["regents", 207],
]

const inputs = shots.flatMap(([name]) => ["-i", name + ".mp4"])
const cuts = shots.map(([, start], i) =>
  `[${i}:v]trim=start_frame=${start}:end_frame=${start + 60},setpts=PTS-STARTPTS[s${i}]`
)
const order = shots.map((_, i) => `[s${i}]`).join("")
cuts.push(`${order}concat=n=${shots.length}:v=1:a=0[out]`)

mkdirSync("rendered", { recursive: true })
execFileSync("ffmpeg", [
  "-v", "error", "-y", ...inputs, "-filter_complex", cuts.join(";"), "-map", "[out]",
  "-c:v", "libx264", "-crf", "15", "-preset", "slow", "-pix_fmt", "yuv420p",
  "-g", "60", "-movflags", "+faststart", "rendered/Regents-vgpu.mp4",
], { stdio: "inherit" })
