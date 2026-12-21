#!/usr/bin/env node
// shot.mjs — single high-resolution screenshot of any studio URL (thumbnails, posters, character sheets).
// Usage: node pipeline/shot.mjs <relative-url> --out <file.jpg|png> [--w 1920 --h 1080] [--wait-ms 200]
import fs from "node:fs";
import path from "node:path";
import { startStudioServer } from "./studio_server.mjs";
import { launchHeadlessBrowser } from "../engine/core/render/browser.mjs";

const argv = process.argv.slice(2);
const url = argv[0];
const get = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
const out = path.resolve(get("--out", "tmp/shot.jpg"));
const W = Number(get("--w", "1920"));
const H = Number(get("--h", "1080"));
const waitMs = Number(get("--wait-ms", "120"));
fs.mkdirSync(path.dirname(out), { recursive: true });

const { server, baseUrl } = await startStudioServer(0);
const browser = await launchHeadlessBrowser();
try {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));
  await page.goto(`${baseUrl}/${url}`, { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForFunction(() => window.READY === true, null, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(waitMs);
  const type = out.toLowerCase().endsWith(".png") ? "png" : "jpeg";
  await page.screenshot({ path: out, type, ...(type === "jpeg" ? { quality: 94 } : {}) });
  console.log(JSON.stringify({ ok: true, out, W, H, errors: errs }));
  if (errs.length) process.exitCode = 1;
  await ctx.close();
} finally {
  await browser.close().catch(() => {});
  server.close();
}
