#!/usr/bin/env node
/**
 * publish_wondersprouts.mjs — publish the WonderSprouts pilot videos to every allowlisted platform
 * through the BrightBean MCP, using the per-platform copy in studio/config/wondersprouts_platform_copy.json.
 *
 * Safety: dry-run by default. Pass --yes to upload and publish. Every target account must be in
 * studio/config/distribution_policy.json allowlist (LinkedIn excluded, Pinterest disabled: no boards).
 * Optional: --only prod:platform[,prod:platform...]  e.g. --only airplanes-long:youtube,airplanes-short-lift:youtube
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const EP = path.join(ROOT, "episodes", "airplanes");
const POLICY_PATH = path.join(ROOT, "studio", "config", "distribution_policy.json");
const COPY_PATH = path.join(ROOT, "studio", "config", "wondersprouts_platform_copy.json");
const args = process.argv.slice(2);
const YES = args.includes("--yes");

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
  const altText = `WonderSprouts kids educational cartoon (${path.basename(path.dirname(file))})`;
  if (size <= 14 * 1024 * 1024) {
    const bytesBase64 = fs.readFileSync(file).toString("base64");
    const r = await mcpCall("social_upload_media", { mediaType: "video", bytesBase64, altText, idempotencyKey: `ws-upload-${sha256File(file).slice(0, 16)}` });
    return { data: r.data, meta };
  }
  const start = await mcpCall("social_request_media_upload", { mediaType: "video", sizeBytes: size, altText, idempotencyKey: `ws-req-${sha256File(file).slice(0, 16)}` });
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
  const fin = await mcpCall("social_finalize_media_upload", { uploadId, parts, durationSec: meta.durationSec, width: meta.width, height: meta.height, idempotencyKey: `ws-fin-${sha256File(file).slice(0, 16)}` });
  return { data: fin.data, meta };
}
async function uploadImage(file) {
  const r = await mcpCall("social_upload_media", { mediaType: "image", bytesBase64: fs.readFileSync(file).toString("base64"), altText: "WonderSprouts thumbnail", idempotencyKey: `ws-img-${sha256File(file).slice(0, 16)}` });
  return r.data;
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
const PRODUCTIONS = ["airplanes-long", "airplanes-short-lift", "airplanes-short-thrust"];

const onlyArg = args.find((a) => a.startsWith("--only=")) || (args.includes("--only") ? args[args.indexOf("--only") + 1] : null);
const only = onlyArg ? new Set(onlyArg.split(",").map((s) => s.trim()).filter(Boolean)) : null;
const skipArg = args.find((a) => a.startsWith("--skip=")) || (args.includes("--skip") ? args[args.indexOf("--skip") + 1] : null);
const skip = skipArg ? new Set(skipArg.split(",").map((s) => s.trim()).filter(Boolean)) : new Set();

function buildJobs() {
  const jobs = [];
  const errors = [];
  for (const prod of PRODUCTIONS) {
    const specName = prod === "airplanes-long" ? "long" : prod.replace("airplanes-", "");
    const spec = JSON.parse(fs.readFileSync(path.join(EP, "specs", `${specName}.json`), "utf-8"));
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
    const fmt = spec.format; // long | short
    const aspect = spec.render.aspect;
    const cp = copyDoc.posts[prod];
    if (!cp) { errors.push(`${prod}: no copy entry`); continue; }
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
        options = { facebook: { publishAs: fmt === "long" ? (rule.longPublishAs || "video") : (rule.publishAs || "reel") } };
      }
      jobs.push({
        productionId: prod, platform, accountId: acc.accountId, handle: acc.handle, format: fmt, aspect, videoFile, meta,
        title, caption, options, copy: p,
        thumbFile: platform === "youtube" && fmt === "long" ? path.join(outDir, "thumbnails", "thumb_1280x720.jpg") : null,
        idempotencyKey: `ws-${prod.toLowerCase()}-${sha}-${platform}-${String(acc.accountId).slice(0, 8)}`,
        receiptDir: path.join(outDir, "distribution"),
      });
    }
  }
  return { jobs, errors };
}

async function main() {
  const { jobs, errors } = buildJobs();
  console.log(`[publish] ${YES ? "LIVE" : "DRY-RUN"} — ${jobs.length} post(s) planned`);
  for (const j of jobs) {
    console.log(`  ${j.productionId} -> ${j.platform} @${j.handle} (${j.accountId})`);
    if (j.title) console.log(`      title[${j.title.length}]: ${j.title}`);
    console.log(`      caption[${j.caption.length}]: ${j.caption.replace(/\s+/g, " ").slice(0, 110)}…`);
    console.log(`      options: ${JSON.stringify(j.options)}${j.thumbFile ? ` thumb=${path.basename(j.thumbFile)}` : ""}`);
    console.log(`      idem: ${j.idempotencyKey}`);
  }
  if (errors.length) {
    console.error("[publish] REFUSED — gate errors:");
    for (const e of errors) console.error("  -", e);
    process.exit(2);
  }
  if (!YES) {
    console.log("[publish] dry-run only — pass --yes to upload and publish");
    return;
  }
  const mediaCache = new Map();
  const thumbCache = new Map();
  const failures = [];
  for (const j of jobs) {
    console.log(`\n[publish] === ${j.productionId} -> ${j.platform} @${j.handle} ===`);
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
      const options = JSON.parse(JSON.stringify(j.options));
      if (j.thumbFile && fs.existsSync(j.thumbFile)) {
        let tid = thumbCache.get(j.productionId);
        if (!tid) { const t = await uploadImage(j.thumbFile); tid = mediaAssetIdOf(t); thumbCache.set(j.productionId, tid); console.log("  thumbnail asset:", tid); }
        if (options.youtube && tid) options.youtube.thumbnail = { assetId: tid };
      }
      if (j.platform === "tiktok") {
        const info = await mcpCall("social_get_tiktok_creator_info", { accountId: j.accountId });
        const d = info.data && info.data.data ? info.data.data : info.data;
        console.log("  tiktok preflight:", JSON.stringify({ canPost: d.canPost, maxSec: d.maxVideoPostDurationSec, opts: d.privacyLevelOptions }));
        if (!d.canPost) throw new Error("TikTok creator info says canPost=false");
        if (!(d.privacyLevelOptions || []).includes(options.tiktok.privacyLevel)) throw new Error("TikTok privacyLevel not allowed: " + JSON.stringify(d.privacyLevelOptions));
        if (j.meta.durationSec > Number(d.maxVideoPostDurationSec || 0)) throw new Error(`video ${j.meta.durationSec}s exceeds TikTok max ${d.maxVideoPostDurationSec}s`);
      }
      const perAccount = { [j.accountId]: { caption: j.caption, ...(j.title ? { title: j.title } : {}), options } };
      const payload = { accounts: [j.accountId], caption: j.caption, mediaAssetIds: [assetId], perAccount, delivery: { mode: "now" }, idempotencyKey: j.idempotencyKey };
      const res = await mcpCall("social_create_draft", payload);
      const d = res.data && res.data.data ? res.data.data : res.data;
      console.log("  create_draft+delivery result:", JSON.stringify(d).slice(0, 700));
      fs.mkdirSync(j.receiptDir, { recursive: true });
      const receipt = {
        at: new Date().toISOString(), mode: "now", productionId: j.productionId, platform: j.platform, accountId: j.accountId, handle: j.handle,
        postId: d && (d.id || d.postId), mediaAssetId: assetId, accounts: [j.accountId], idempotencyKey: j.idempotencyKey, scheduledAt: null,
        response: d,
      };
      fs.writeFileSync(path.join(j.receiptDir, `receipt-${j.productionId}-${j.platform}-${Date.now()}.json`), JSON.stringify(receipt, null, 2));
    } catch (e) {
      console.error("  FAILED:", e.message);
      failures.push(`${j.productionId}:${j.platform}: ${e.message}`);
    }
  }
  console.log(`\n[publish] done. failures=${failures.length}`);
  for (const f of failures) console.log("  -", f);
  if (failures.length) process.exit(1);
}
main().catch((e) => { console.error("ERROR:", e.message); process.exit(1); });
