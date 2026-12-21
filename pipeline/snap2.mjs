#!/usr/bin/env node
// snap2.mjs — snapshot arbitrary studio URLs at given times (visual QA).
// Usage: node pipeline/snap2.mjs <relative-url, e.g. studio/renderer/test-characters.html> --aspect 16:9 --times 0.5 --out tmp/snaps --scale 0.6 [--full]
import fs from "node:fs";
import path from "node:path";
import { startStudioServer } from "./studio_server.mjs";
import { launchHeadlessBrowser } from "../engine/core/render/browser.mjs";

const args = process.argv.slice(2);
const url = args[0];
const get = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const aspect = get("--aspect", "16:9");
const times = get("--times", "0.5").split(",").map(Number);
const outDir = path.resolve(get("--out", "tmp/snaps2"));
const scale = Number(get("--scale", "0.6"));
const tag = get("--tag", "");
const full = args.includes("--full");
fs.mkdirSync(outDir, { recursive: true });

const { server, baseUrl } = await startStudioServer(0);
const browser = await launchHeadlessBrowser();
try {
  const W = aspect === "9:16" ? 1080 : 1920;
  const H = aspect === "9:16" ? 1920 : 1080;
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: scale });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });
  const sep = url.includes("?") ? "&" : "?";
  const target = `${baseUrl}/${url}${url.includes("aspect=") ? "" : `${sep}aspect=${encodeURIComponent(aspect)}`}${full ? "" : "&capture=1"}`;
  await page.goto(target, { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForFunction(() => window.READY === true && typeof window.seekTo === "function", null, { timeout: 15000 });
  for (const t of times) {
    await page.evaluate((sec) => window.seekTo(sec), t);
    await page.waitForTimeout(50);
    const name = `${tag || "snap"}_${aspect.replace(":", "x")}_t${t.toFixed(2).padStart(6, "0")}.jpg`;
    const p = path.join(outDir, name);
    await page.screenshot({ path: p, type: "jpeg", quality: 84 });
    console.log("snap", p);
  }
  if (errors.length) console.log("PAGE ERRORS:", errors.join(" | "));
  await ctx.close();
} finally {
  await browser.close();
  server.close();
}
