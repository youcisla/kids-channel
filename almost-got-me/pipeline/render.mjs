#!/usr/bin/env node
// render.mjs — parallel deterministic renderer for Almost Got Me pilots (explainer-video engine).
// Multiple headless pages seek() in parallel and capture the 1:1 canvas as JPEG; ffmpeg encodes H.264 + AAC.
// Supports resumable renders (existing frames are skipped) and reports frames/sec.
//
// Usage: node pipeline/render_fast.mjs <relative-url e.g. episodes/airplanes/work/long/index.html> --aspect 16:9 --out out.mp4
//        [--fps 30] [--workers 6] [--crf 18] [--preset fast] [--audio master.wav] [--resume] [--poster poster.jpg --poster-time 5.6]
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { startStudioServer } from "./server.mjs";
import { chromium } from "../../engine/node_modules/playwright-core/index.mjs";
import { findChromeExecutable } from "../../engine/core/render/browser.mjs";

// Software 2D canvas rasterisation: running several GPU-accelerated 1080p canvases at once in
// headless Chrome caused intermittent missing tiles / black frames under raster-memory pressure.
async function launchSoftwareBrowser() {
  const executablePath = findChromeExecutable();
  const opts = {
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-dev-shm-usage",
      "--disable-gpu",
      "--disable-accelerated-2d-canvas",
      "--disable-gpu-compositing",
      "--font-render-hinting=none",
      "--hide-scrollbars",
      "--mute-audio",
    ],
  };
  if (executablePath) opts.executablePath = executablePath;
  return chromium.launch(opts);
}

const argv = process.argv.slice(2);
const url = argv[0];
const get = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
const aspect = get("--aspect", "16:9");
const fps = Number(get("--fps", "30"));
const out = get("--out", null);
if (!url || !out) { console.error("usage: node pipeline/render_fast.mjs <url> --out <mp4> [--aspect 16:9] [--fps 30] [--workers N] [--audio wav] [--resume] [--poster jpg --poster-time s]"); process.exit(1); }
const absOut = path.resolve(out);
const workers = Number(get("--workers", String(Math.max(2, Math.min(6, (await import("node:os")).cpus().length - 2)))));
const crf = get("--crf", "18");
const preset = get("--preset", "fast");
const audio = get("--audio", null);
const resume = argv.includes("--resume");
const keepFrames = argv.includes("--keep-frames");
const poster = get("--poster", null);
const posterTime = Number(get("--poster-time", "5.6"));
const quality = Number(get("--quality", "0.93"));
const maxFrames = get("--max-frames", null) ? Number(get("--max-frames")) : null;

const W = aspect === "9:16" ? 1080 : 1920;
const H = aspect === "9:16" ? 1920 : 1080;
const framesDir = path.join(path.dirname(absOut), `_frames_${path.basename(absOut, ".mp4")}`);
fs.mkdirSync(framesDir, { recursive: true });
fs.mkdirSync(path.dirname(absOut), { recursive: true });

const t0 = Date.now();
const { server, baseUrl } = await startStudioServer(0);
const browser = await launchSoftwareBrowser();
let ok = false;
try {
  const sep = url.includes("?") ? "&" : "?";
  const fullUrl = `${baseUrl}/${url}${url.includes("aspect=") ? "" : `${sep}aspect=${encodeURIComponent(aspect)}`}${url.includes("capture=") ? "" : "&capture=1"}`;
  const pages = [];
  for (let w = 0; w < workers; w++) {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const errs = [];
    page.on("pageerror", (e) => errs.push(e.message));
    await page.goto(fullUrl, { waitUntil: "networkidle", timeout: 45000 });
    await page.waitForFunction(() => window.READY === true && typeof window.seekTo === "function", null, { timeout: 20000 });
    pages.push({ page, errs });
  }
  const duration = await pages[0].page.evaluate(() => Number(window.DUR || (window.EXPLAINER_META && window.EXPLAINER_META.duration) || 0));
  if (!(duration > 0)) throw new Error("page reported zero duration");
  let totalFrames = Math.round(duration * fps);
  if (maxFrames) totalFrames = Math.min(totalFrames, maxFrames);
  console.log(`[render] ${url} ${aspect} ${W}x${H} ${duration}s @${fps}fps → ${totalFrames} frames, ${workers} workers`);

  if (poster) {
    const p = pages[0].page;
    await p.evaluate((t) => window.seekTo(t), Math.min(posterTime, duration - 0.05));
    const buf = await p.screenshot({ type: "jpeg", quality: 95 });
    fs.writeFileSync(path.resolve(poster), buf);
    console.log("[render] poster:", path.resolve(poster));
  }

  let next = 0;
  let done = 0;
  let skipped = 0;
  let lastLog = Date.now();
  const framePath = (i) => path.join(framesDir, `f_${String(i).padStart(6, "0")}.jpg`);
  async function workerLoop({ page, errs }) {
    while (true) {
      const i = next++;
      if (i >= totalFrames) return;
      const fp = framePath(i);
      if (resume && fs.existsSync(fp) && fs.statSync(fp).size > 500) { skipped++; done++; continue; }
      if (errs.length) throw new Error(`page error: ${errs[0]}`);
      const t = i / fps;
      // page.screenshot (CDP) forces a fresh compositor frame for this page. Direct canvas.toDataURL
      // on several background pages at once intermittently returned partial/blank frames in headless Chrome.
      await page.evaluate((tt) => window.seekTo(tt), t);
      const buf = await page.screenshot({ type: "jpeg", quality: 92 });
      const tmp = fp + ".tmp";
      fs.writeFileSync(tmp, buf);
      fs.renameSync(tmp, fp);
      done++;
      if (Date.now() - lastLog > 5000) {
        lastLog = Date.now();
        const el = (Date.now() - t0) / 1000;
        process.stdout.write(`[render] ${done}/${totalFrames} frames (${(done / el).toFixed(1)} fps, eta ${(((totalFrames - done) * el) / Math.max(1, done)).toFixed(0)}s)\n`);
      }
    }
  }
  await Promise.all(pages.map((p) => workerLoop(p)));
  for (const p of pages) if (p.errs.length) throw new Error("page error: " + p.errs[0]);

  const ffArgs = ["-y", "-loglevel", "error", "-framerate", String(fps), "-i", path.join(framesDir, "f_%06d.jpg")];
  if (audio) ffArgs.push("-i", path.resolve(audio));
  ffArgs.push(
    "-vf", "scale=in_range=full:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p",
    "-c:v", "libx264", "-preset", preset, "-crf", String(crf),
    "-pix_fmt", "yuv420p", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-r", String(fps)
  );
  if (audio) ffArgs.push("-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest");
  ffArgs.push("-movflags", "+faststart", absOut);
  execFileSync("ffmpeg", ffArgs, { stdio: "inherit" });
  if (!keepFrames) fs.rmSync(framesDir, { recursive: true, force: true });
  const wall = (Date.now() - t0) / 1000;
  const result = { ok: true, out: absOut, aspect, width: W, height: H, fps, durationSec: duration, frames: totalFrames, skipped, workers, wallSec: Number(wall.toFixed(1)), framesPerSec: Number((totalFrames / wall).toFixed(2)), videoFps: Number(((totalFrames - skipped) / wall).toFixed(2)) };
  console.log(JSON.stringify(result));
  ok = true;
} finally {
  await browser.close().catch(() => {});
  server.close();
  if (!ok) console.error("[render] FAILED — frames kept at", framesDir);
}
