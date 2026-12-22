#!/usr/bin/env node
/**
 * schedule_week1.mjs — schedule the 18 WonderSprouts Week-1 Shorts on every allowlisted platform.
 *
 * Safety: dry-run by default; pass --yes to upload media and schedule. Gates mirror publish_wondersprouts.mjs:
 * allowlist + blocked handle patterns + aspect/duration rules + QA reports + madeForKids + per-platform copy limits.
 * Slots (Europe/Paris): Wed 2026-12-23 .. Mon 2026-12-28, 3 videos/day at 07:30, 13:00, 17:30.
 * Tue 2026-12-22 is covered by the three airplanes pilot videos already published that day.
 * Optional: --only prod:platform[,prod:platform...]  --skip prod:platform[,...]  --prods prod[,prod...]
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const EP = path.join(ROOT, "episodes", "wondersprouts-week1");
const POLICY_PATH = path.join(ROOT, "studio", "config", "distribution_policy.json");
const COPY_PATH = path.join(ROOT, "studio", "config", "wondersprouts_week1_copy.json");
const args = process.argv.slice(2);
const YES = args.includes("--yes");

const SCHEDULE = [
  ["ws-trains-track", "2026-12-23T07:30:00+01:00"],
  ["ws-sky-blue", "2026-12-23T13:00:00+01:00"],
  ["ws-rain-cycle", "2026-12-23T17:30:00+01:00"],
  ["ws-submarine-dive", "2026-12-24T07:30:00+01:00"],
  ["ws-thunder-lightning", "2026-12-24T13:00:00+01:00"],
  ["ws-moon-phases", "2026-12-24T17:30:00+01:00"],
  ["ws-maglev-magnets", "2026-12-25T07:30:00+01:00"],
  ["ws-soap-clean", "2026-12-25T13:00:00+01:00"],
  ["ws-ice-floats", "2026-12-25T17:30:00+01:00"],
  ["ws-bird-beaks", "2026-12-26T07:30:00+01:00"],
  ["ws-trex-arms", "2026-12-26T13:00:00+01:00"],
  ["ws-octopus-hearts", "2026-12-26T17:30:00+01:00"],
  ["ws-rocket-no-wings", "2026-12-27T07:30:00+01:00"],
  ["ws-mars-red", "2026-12-27T13:00:00+01:00"],
  ["ws-waves-beach", "2026-12-27T17:30:00+01:00"],
  ["ws-trees-drink", "2026-12-28T07:30:00+01:00"],
  ["ws-sea-salty", "2026-12-28T13:00:00+01:00"],
  ["ws-birds-sing", "2026-12-28T17:30:00+01:00"],
];

function loadConfig() {
  const p = path.join(os.homedir(), ".claude.json");
  const c = JSON.parse(fs.readFileSync(p, "utf-8"));
  for (const key of Object.keys(c.projects || {})) {
    const bb = c.projects[key] && c.projects[key].mcpServers && c.projects[key].mcpServers.brightbean;
    if (bb && bb.url) return bb;
  }
  throw new Error("Brightbean MCP config not found in ~/.claude.json");
}
const CFG = loadConfig();
let rpcId = 1;
async function mcpCallOnce(name, toolArgs = {}) {
  const res = await fetch(CFG.url, {
    method: "POST",
    headers: { ...(CFG.headers || {}), "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: rpcId++, method: "tools/call", params: { name, arguments: toolArgs } }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} from MCP for ${name}: ${(await res.text()).slice(0, 300)}`);
  const ct = res.headers.get("content-type") || "";
  const raw = await res.text();
  let payload;
  if (ct.includes("text/event-stream")) {
    const lines = raw.split(/\r?\n/).filter((l) => l.startsWith("data:"));
    payload = JSON.parse(lines[lines.length - 1].slice(5).trim());
  } else payload = JSON.parse(raw);
  if (payload.error) throw new Error(`MCP error for ${name}: ${payload.error.message || JSON.stringify(payload.error)}`);
  const content = (payload.result && payload.result.content) || [];
  const texts = content.filter((c) => c.type === "text").map((c) => c.text);
  let data = null;
  for (let i = texts.length - 1; i >= 0 && data === null; i--) { try { data = JSON.parse(texts[i]); } catch {} }
  if (payload.result && payload.result.isError) throw new Error(`Tool ${name} failed: ${texts.join(" ").slice(0, 800)}`);
  return { texts, data: data != null ? data : texts.join("\n") };
}
async function mcpCall(name, toolArgs = {}, attempts = 3) {
  let lastErr;
  for (let a = 0; a < attempts; a++) {
    try { return await mcpCallOnce(name, toolArgs); }
    catch (e) { lastErr = e; if (a < attempts - 1) await new Promise((r) => setTimeout(r, 2000 * (a + 1))); }
  }
  throw lastErr;
}
const sha256File = (file) => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
function probeMedia(file) {
  const out = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:format=duration", "-of", "json", file], { encoding: "utf-8" });
  const j = JSON.parse(out); const s = (j.streams && j.streams[0]) || {};
  return { width: Number(s.width), height: Number(s.height), durationSec: Number(j.format && j.format.duration) };
}
async function uploadVideo(file) {
  const size = fs.statSync(file).size;
  const meta = probeMedia(file);
  const altText = `WonderSprouts kids educational short (${path.basename(path.dirname(file))})`;
  const sha = sha256File(file);
  if (size <= 14 * 1024 * 1024) {
    const bytesBase64 = fs.readFileSync(file).toString("base64");
    const r = await mcpCall("social_upload_media", { mediaType: "video", bytesBase64, altText, idempotencyKey: `wsw1-upload-${sha.slice(0, 16)}` });
    return { data: r.data, meta };
  }
  const start = await mcpCall("social_request_media_upload", { mediaType: "video", sizeBytes: size, altText, idempotencyKey: `wsw1-req-${sha.slice(0, 16)}` });
  const d = start.data || {};
  const uploadId = d.uploadId || d.mediaAssetId || d.id;
  if (!uploadId) throw new Error("social_request_media_upload returned no uploadId: " + JSON.stringify(d).slice(0, 500));
  const partCount = Number(d.partCount);
  const parts = [];
  let batch = d.urls || d.parts || d.uploadUrls || [];
  const fd = fs.openSync(file, "r");
  try {
    let next = 1;
    while (next <= partCount) {
      if (!batch.length) {
        const more = await mcpCall("social_sign_upload_parts", { uploadId, fromPart: next, count: Math.min(16, partCount - next + 1) });
        batch = (more.data && (more.data.urls || more.data.parts || more.data.uploadUrls)) || [];
        if (!batch.length) throw new Error("social_sign_upload_parts returned no urls: " + JSON.stringify(more.data).slice(0, 300));
      }
      const item = batch.shift();
      const url = typeof item === "string" ? item : item.url || item.uploadUrl;
      const partNumber = typeof item === "string" ? next : Number(item.partNumber || item.part || next);
      const range = typeof item === "string" ? null : item.range || item.rangeStart || null;
      const chunkSize = Math.ceil(size / partCount);
      const startByte = range != null ? Number(range) : (partNumber - 1) * chunkSize;
      const len = Math.min(chunkSize, size - startByte);
      const buf = Buffer.alloc(len);
      fs.readSync(fd, buf, 0, len, startByte);
      let put, lastErr;
      for (let a = 0; a < 4; a++) {
        try { put = await fetch(url, { method: "PUT", body: buf }); if (put.ok) break; lastErr = new Error(`PUT part ${partNumber} HTTP ${put.status}: ${(await put.text()).slice(0, 200)}`); }
        catch (e) { lastErr = e; }
        await new Promise((r) => setTimeout(r, 1500 * (a + 1)));
      }
      if (!put || !put.ok) throw lastErr || new Error(`PUT part ${partNumber} failed`);
      const etag = (put.headers.get("etag") || "").replace(/"/g, "");
      parts.push({ partNumber, etag });
      next = partNumber + 1;
    }
  } finally { fs.closeSync(fd); }
  const fin = await mcpCall("social_finalize_media_upload", { uploadId, parts, durationSec: meta.durationSec, width: meta.width, height: meta.height, idempotencyKey: `wsw1-fin-${sha.slice(0, 16)}` });
  return { data: fin.data, meta };
}
function mediaAssetIdOf(up) {
  const d = up && up.data ? up.data : up;
  const inner = d && d.data ? d.data : d;
  return inner && (inner.mediaAssetId || inner.id || inner.assetId || (inner.asset && inner.asset.id));
}

const policy = JSON.parse(fs.readFileSync(POLICY_PATH, "utf-8"));
const copyDoc = JSON.parse(fs.readFileSync(COPY_PATH, "utf-8"));
const allowByPlatform = {};
for (const [plat, accs] of Object.entries(policy.accountIsolation.allowlist || {})) for (const a of accs) allowByPlatform[plat] = a;
const blocked = (policy.accountIsolation.blockedHandlePatterns || []).map((s) => s.toLowerCase());
const PLATFORMS = ["youtube", "instagram", "tiktok", "facebook"];
const onlyArg = args.find((a) => a.startsWith("--only=")) || (args.includes("--only") ? args[args.indexOf("--only") + 1] : null);
const only = onlyArg ? new Set(onlyArg.split(",").map((s) => s.trim()).filter(Boolean)) : null;
const skipArg = args.find((a) => a.startsWith("--skip=")) || (args.includes("--skip") ? args[args.indexOf("--skip") + 1] : null);
const skip = skipArg ? new Set(skipArg.split(",").map((s) => s.trim()).filter(Boolean)) : new Set();
const prodsArg = args.find((a) => a.startsWith("--prods=")) || (args.includes("--prods") ? args[args.indexOf("--prods") + 1] : null);
const prods = prodsArg ? new Set(prodsArg.split(",").map((s) => s.trim()).filter(Boolean)) : null;

function buildJobs() {
  const jobs = [];
  const errors = [];
  for (const [prod, at] of SCHEDULE) {
    if (prods && !prods.has(prod)) continue;
    const spec = JSON.parse(fs.readFileSync(path.join(EP, "specs", `${prod}.json`), "utf-8"));
    const outDir = path.join(EP, "out", prod);
    const videoFile = path.join(outDir, "video.mp4");
    if (!fs.existsSync(videoFile)) { errors.push(`${prod}: missing video ${videoFile}`); continue; }
    for (const [rel, key] of [["qa/readcheck.json", "readcheck"], ["audio_report.json", "audio"], ["qa/video_qa.json", "video"], ["qa/schema_validation.json", "schema"]]) {
      const qp = path.join(outDir, rel);
      if (!fs.existsSync(qp)) { errors.push(`${prod}: QA report missing ${rel}`); continue; }
      const q = JSON.parse(fs.readFileSync(qp, "utf-8"));
      const ok = key === "schema" ? q.ok === true : q.passed === true;
      if (!ok) errors.push(`${prod}: QA report not passed ${rel}`);
    }
    const meta = probeMedia(videoFile);
    const sha = sha256File(videoFile).slice(0, 12);
    const fmt = spec.format;
    const aspect = spec.render.aspect;
    const cp = (copyDoc.episodes || {})[prod];
    if (!cp) { errors.push(`${prod}: no copy entry`); continue; }
    const slotTag = new Date(at).toISOString().replace(/[-:]/g, "").slice(0, 13);
    for (const platform of PLATFORMS) {
      if (only && !only.has(`${prod}:${platform}`)) continue;
      if (skip.has(`${prod}:${platform}`)) continue;
      const acc = allowByPlatform[platform];
      if (!acc) { errors.push(`${prod}:${platform}: no allowlisted account`); continue; }
      const rule = (policy.platformRules || {})[platform] || {};
      if (rule.enabled === false) { errors.push(`${prod}:${platform}: platform disabled`); continue; }
      if (blocked.some((b) => (acc.handle || "").toLowerCase().includes(b))) errors.push(`${prod}:${platform}: blocked handle pattern`);
      if (Array.isArray(rule.aspects) && !rule.aspects.includes(aspect)) errors.push(`${prod}:${platform}: aspect ${aspect} not allowed`);
      const durRule = rule[fmt];
      if (durRule && durRule.enabled !== false && durRule.minSec != null && !(meta.durationSec >= durRule.minSec && meta.durationSec <= durRule.maxSec)) errors.push(`${prod}:${platform}: duration ${meta.durationSec.toFixed(1)}s outside ${durRule.minSec}-${durRule.maxSec}s`);
      const p = cp[platform];
      if (!p) { errors.push(`${prod}:${platform}: no copy`); continue; }
      let title = null, caption = "", options = {};
      if (platform === "youtube") {
        const yt = spec.publication?.youtube || {};
        if (spec.audience?.madeForKids !== true || yt.madeForKids !== true) errors.push(`${prod}:youtube: madeForKids must be explicitly true`);
        title = p.title; caption = p.description;
        if (title.length > (rule.maxTitleChars || 100)) errors.push(`${prod}:youtube: title too long (${title.length})`);
        if (caption.length > (rule.maxDescriptionChars || 5000)) errors.push(`${prod}:youtube: description too long (${caption.length})`);
        options = { youtube: { privacyStatus: yt.privacyStatus || "public", madeForKids: true, containsSyntheticMedia: Boolean(yt.containsSyntheticMedia), categoryId: yt.categoryId || "27", tags: p.tags || [] } };
      } else if (platform === "instagram") {
        caption = p.caption;
        if (caption.length > 2200) errors.push(`${prod}:instagram: caption too long (${caption.length})`);
        options = { instagram: { publishAs: "feed" } };
      } else if (platform === "tiktok") {
        caption = p.caption;
        if (caption.length > 2200) errors.push(`${prod}:tiktok: caption too long (${caption.length})`);
        options = { tiktok: { privacyLevel: "PUBLIC_TO_EVERYONE", allowComment: false, allowDuet: false, allowStitch: false } };
      } else if (platform === "facebook") {
        title = null;
        caption = `${p.title}\n\n${p.description}`;
        options = { facebook: { publishAs: rule.publishAs || "reel" } };
      }
      jobs.push({
        productionId: prod, platform, accountId: acc.accountId, handle: acc.handle, format: fmt, aspect, videoFile, meta,
        title, caption, options, scheduledAt: at,
        idempotencyKey: `wsw1-${prod}-${sha}-${platform}-${String(acc.accountId).slice(0, 8)}-${slotTag}`,
        receiptDir: path.join(outDir, "distribution"),
      });
    }
  }
  return { jobs, errors };
}

async function main() {
  const { jobs, errors } = buildJobs();
  console.log(`[schedule] ${YES ? "LIVE" : "DRY-RUN"} — ${jobs.length} post(s) planned`);
  for (const j of jobs) {
    console.log(`  ${j.scheduledAt}  ${j.productionId} -> ${j.platform} @${j.handle}`);
    if (j.title) console.log(`      title[${j.title.length}]: ${j.title}`);
    console.log(`      caption[${j.caption.length}]: ${j.caption.replace(/\s+/g, " ").slice(0, 100)}…  dur=${j.meta.durationSec.toFixed(1)}s ${j.meta.width}x${j.meta.height}`);
    console.log(`      idem: ${j.idempotencyKey}`);
  }
  if (errors.length) {
    console.error("[schedule] REFUSED — gate errors:");
    for (const e of errors) console.error("  -", e);
    process.exit(2);
  }
  if (!YES) {
    console.log("[schedule] dry-run only — pass --yes to upload media and schedule");
    return;
  }
  const mediaCache = new Map();
  const tiktokPreflight = new Map();
  const failures = [];
  for (const j of jobs) {
    console.log(`\n[schedule] === ${j.scheduledAt} ${j.productionId} -> ${j.platform} @${j.handle} ===`);
    try {
      let assetId = mediaCache.get(j.productionId);
      if (!assetId) {
        console.log("  uploading video…");
        const up = await uploadVideo(j.videoFile);
        assetId = mediaAssetIdOf(up);
        if (!assetId) throw new Error("upload returned no mediaAssetId: " + JSON.stringify(up).slice(0, 500));
        mediaCache.set(j.productionId, assetId);
        console.log("  video mediaAssetId:", assetId);
      } else {
        console.log("  reusing video mediaAssetId:", assetId);
      }
      if (j.platform === "tiktok") {
        let d = tiktokPreflight.get(j.accountId);
        if (!d) {
          const info = await mcpCall("social_get_tiktok_creator_info", { accountId: j.accountId });
          d = info.data && info.data.data ? info.data.data : info.data;
          tiktokPreflight.set(j.accountId, d);
          console.log("  tiktok preflight:", JSON.stringify({ canPost: d.canPost, maxSec: d.maxVideoPostDurationSec, opts: d.privacyLevelOptions }));
        }
        if (!d.canPost) throw new Error("TikTok creator info says canPost=false");
        if (!(d.privacyLevelOptions || []).includes(j.options.tiktok.privacyLevel)) throw new Error("TikTok privacyLevel not allowed: " + JSON.stringify(d.privacyLevelOptions));
        if (j.meta.durationSec > Number(d.maxVideoPostDurationSec || 0)) throw new Error(`video ${j.meta.durationSec}s exceeds TikTok max ${d.maxVideoPostDurationSec}s`);
      }
      const perAccount = { [j.accountId]: { caption: j.caption, ...(j.title ? { title: j.title } : {}), options: j.options } };
      const payload = { accounts: [j.accountId], caption: j.caption, mediaAssetIds: [assetId], perAccount, delivery: { mode: "at", at: j.scheduledAt }, idempotencyKey: j.idempotencyKey };
      const res = await mcpCall("social_create_draft", payload);
      const d = res.data && res.data.data ? res.data.data : res.data;
      console.log("  schedule result:", JSON.stringify(d).slice(0, 700));
      fs.mkdirSync(j.receiptDir, { recursive: true });
      const postObj = d && (d.post || d);
      const receipt = {
        at: new Date().toISOString(), mode: "at", productionId: j.productionId, platform: j.platform, accountId: j.accountId, handle: j.handle,
        postId: postObj && (postObj.id || postObj.postId), mediaAssetId: assetId, accounts: [j.accountId], idempotencyKey: j.idempotencyKey, scheduledAt: j.scheduledAt,
        response: d,
      };
      fs.writeFileSync(path.join(j.receiptDir, `receipt-schedule-${j.productionId}-${j.platform}-${Date.now()}.json`), JSON.stringify(receipt, null, 2));
    } catch (e) {
      console.error("  FAILED:", e.message);
      failures.push(`${j.productionId}:${j.platform}: ${e.message}`);
    }
  }
  console.log(`\n[schedule] done. failures=${failures.length}`);
  for (const f of failures) console.log("  -", f);
  if (failures.length) process.exit(1);
}
main().catch((e) => { console.error("ERROR:", e.message); process.exit(1); });
