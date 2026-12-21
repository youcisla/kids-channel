#!/usr/bin/env node
// Snapshot key timestamps of an episode HTML for visual QA (headless Chrome via engine runtime).
// Usage: node pipeline/snap.mjs <episode-dir> <aspect> <times,comma,separated> <out-dir> [scale]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const engine = path.resolve(__dirname, "../engine");
const { startStaticServer } = await import(new URL("file:///" + path.join(engine, "core/render/server.mjs").replace(/\\/g, "/")).href);
const { launchHeadlessBrowser, resolveTargetUrl } = await import(new URL("file:///" + path.join(engine, "core/render/browser.mjs").replace(/\\/g, "/")).href);

const [targetArg, aspectArg = "9:16", timesArg = "1.8,5.8,9.8,13.8,17.8,21.8,25.8,29.8", outArg = "tmp/snaps", scaleArg = "0.5"] = process.argv.slice(2);
const target = path.resolve(targetArg);
const aspect = aspectArg;
const times = timesArg.split(",").map(Number);
const outDir = path.resolve(outArg);
const scale = Number(scaleArg);
fs.mkdirSync(outDir, { recursive: true });

const resolved = resolveTargetUrl(target, "", engine);
const srv = await startStaticServer({ rootDir: engine, extraMount: resolved.extraMount });
const browser = await launchHeadlessBrowser();
try {
  const W = aspect === "9:16" ? 1080 : 1920;
  const H = aspect === "9:16" ? 1920 : 1080;
  const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: scale });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const extraQ = resolved.extraQuery ? `&${resolved.extraQuery}` : "";
  await page.goto(`${srv.baseUrl}${resolved.urlPath}?aspect=${encodeURIComponent(aspect)}&capture=1${extraQ}`, { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForFunction(() => window.READY === true && typeof window.seekTo === "function", null, { timeout: 15000 });
  for (const t of times) {
    await page.evaluate((sec) => window.seekTo(sec), t);
    await page.waitForTimeout(60);
    const name = `${aspect.replace(":", "x")}_t${String(t.toFixed(2)).padStart(5, "0")}.jpg`;
    const p = path.join(outDir, name);
    await page.screenshot({ path: p, type: "jpeg", quality: 82 });
    console.log("snap", p);
  }
  if (errors.length) console.log("PAGE ERRORS:", errors.join(" | "));
  await context.close();
} finally {
  await browser.close();
  await srv.close();
}
