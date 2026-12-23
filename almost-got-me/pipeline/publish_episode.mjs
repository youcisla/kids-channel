#!/usr/bin/env node
// Publish one Almost Got Me episode to Brightbean: upload media, schedule per platform, read back, ledger.
// Usage: node pipeline/publish_episode.mjs episodes/s1e01/publication.json [--yes] [--only=platform,...]
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const args = process.argv.slice(2);
const PUB_REL = args.find((a) => !a.startsWith("--")) || "episodes/s1e01/publication.json";
const YES = args.includes("--yes");
const onlyArg = args.find((a) => a.startsWith("--only="));
const only = onlyArg ? new Set(onlyArg.slice(7).split(",").map((s) => s.trim()).filter(Boolean)) : null;
const LEDGER = path.join(ROOT, "operations", "ledger.csv");
const RECEIPTS = path.join(ROOT, "operations", "receipts");
const MEDIA_STATE = path.join(ROOT, "operations", "media.json");
const PLATFORMS = ["facebook", "instagram", "tiktok", "youtube"];
const LIMITS = { facebook: 63206, instagram: 2200, tiktok: 2200, youtube: 5000 };
const LEDGER_HEADER = "date,episode_id,platform,account_id,post_id,idempotency_key,status,scheduled_at,media_asset_id,cover,created_at,notes";

function loadConfig() {
  const c = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".claude.json"), "utf8"));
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
  const raw = await res.text();
  const ct = res.headers.get("content-type") || "";
  let payload;
  if (ct.includes("text/event-stream")) {
    const lines = raw.split(/\r?\n/).filter((l) => l.startsWith("data:"));
    payload = JSON.parse(lines[lines.length - 1].slice(5).trim());
  } else payload = JSON.parse(raw);
  if (payload.error) throw new Error(`MCP error for ${name}: ${payload.error.message || JSON.stringify(payload.error)}`);
  const content = (payload.result && payload.result.content) || [];
  const texts = content.filter((c) => c.type === "text").map((c) => c.text);
  let data = null;
  for (let i = texts.length - 1; i >= 0 && data === null; i--) {
    try { data = JSON.parse(texts[i].slice(Math.max(0, texts[i].indexOf("{")), texts[i].lastIndexOf("}") + 1)); } catch {}
  }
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
  const out = execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,width,height:format=duration", "-of", "json", file], { encoding: "utf-8" });
  const j = JSON.parse(out);
  const v = (j.streams || []).find((s) => s.codec_type === "video") || {};
  const a = (j.streams || []).find((s) => s.codec_type === "audio");
  return { width: Number(v.width), height: Number(v.height), durationSec: Number(j.format && j.format.duration), hasAudio: Boolean(a) };
}
function readLedger() {
  if (!fs.existsSync(LEDGER)) return [];
  const raw = fs.readFileSync(LEDGER, "utf-8").trim();
  if (!raw) return [];
  const text = raw.endsWith("\n") ? raw.slice(0, -1) : raw;
  const records = [];
  let row = [], cur = "", quote = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      if (ch === '"' && text[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quote = false;
      else cur += ch;
    } else if (ch === '"') quote = true;
    else if (ch === ",") { row.push(cur); cur = ""; }
    else if (ch === "\n") { row.push(cur); cur = ""; records.push(row); row = []; }
    else cur += ch;
  }
  if (cur.length || row.length) { row.push(cur); records.push(row); }
  const [header, ...body] = records;
  const rows = [];
  for (const r of body) { const o = {}; header.forEach((h, i) => (o[h] = r[i] ?? "")); rows.push(o); }
  return rows;
}
function csvCell(v) { const s = String(v ?? ""); return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }
function appendLedger(row) {
  fs.mkdirSync(path.dirname(LEDGER), { recursive: true });
  if (!fs.existsSync(LEDGER) || !fs.readFileSync(LEDGER, "utf-8").trim()) fs.writeFileSync(LEDGER, `${LEDGER_HEADER}\n`);
  const cols = LEDGER_HEADER.split(",");
  fs.appendFileSync(LEDGER, cols.map((c) => csvCell(row[c])).join(",") + "\n");
}
function loadMediaState() { try { return JSON.parse(fs.readFileSync(MEDIA_STATE, "utf-8")); } catch { return {}; } }
function saveMediaState(s) { fs.mkdirSync(path.dirname(MEDIA_STATE), { recursive: true }); fs.writeFileSync(MEDIA_STATE, JSON.stringify(s, null, 2)); }

async function uploadVideo(file, altText, keyPrefix) {
  const size = fs.statSync(file).size;
  const meta = probeMedia(file);
  const sha = sha256File(file);
  if (size <= 14 * 1024 * 1024) {
    const bytesBase64 = fs.readFileSync(file).toString("base64");
    const r = await mcpCall("social_upload_media", { mediaType: "video", bytesBase64, altText, idempotencyKey: `${keyPrefix}-upload-${sha.slice(0, 16)}` });
    return { data: r.data, meta };
  }
  const start = await mcpCall("social_request_media_upload", { mediaType: "video", sizeBytes: size, altText, idempotencyKey: `${keyPrefix}-req-${sha.slice(0, 16)}` });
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
  const fin = await mcpCall("social_finalize_media_upload", { uploadId, parts, durationSec: meta.durationSec, width: meta.width, height: meta.height, idempotencyKey: `${keyPrefix}-fin-${sha.slice(0, 16)}` });
  return { data: fin.data, meta };
}
function mediaAssetIdOf(up) {
  const d = up && up.data ? up.data : up;
  const inner = d && d.data ? d.data : d;
  return inner && (inner.mediaAssetId || inner.id || inner.assetId || (inner.asset && inner.asset.id));
}
async function uploadImage(file, altText, key) {
  const bytesBase64 = fs.readFileSync(file).toString("base64");
  const r = await mcpCall("social_upload_media", { mediaType: "image", bytesBase64, altText, idempotencyKey: key });
  return mediaAssetIdOf(r);
}
function validate(platform, p, meta) {
  const errs = [];
  if (!p.accountId) errs.push("bad accountId");
  if (!p.idempotencyKey || p.idempotencyKey.length > 128) errs.push("bad idempotencyKey");
  if (!p.caption || p.caption.length > LIMITS[platform]) errs.push(`caption length ${p.caption?.length} > ${LIMITS[platform]}`);
  if (platform === "youtube") {
    if (!p.title || p.title.length > 100) errs.push(`title length ${p.title?.length} > 100`);
    if (p.options.youtube.privacyStatus !== "public" || p.options.youtube.madeForKids !== false) errs.push("privacy/madeForKids wrong");
    if (p.options.youtube.containsSyntheticMedia !== true) errs.push("AI disclosure missing");
    if (!Array.isArray(p.options.youtube.tags) || !p.options.youtube.tags.length) errs.push("tags missing");
  } else if (!p.title) errs.push("title missing");
  if (!p.cover || !fs.existsSync(path.join(ROOT, p.cover))) errs.push(`cover missing: ${p.cover}`);
  if (platform === "facebook" && !["reel", "video"].includes(p.options.facebook?.publishAs)) errs.push("publishAs invalid");
  if (platform === "instagram" && p.options.instagram?.publishAs !== "feed") errs.push("publishAs invalid");
  if (platform === "tiktok" && p.options.tiktok?.privacyLevel !== "PUBLIC_TO_EVERYONE") errs.push("privacy invalid");
  if (!p.options[platform]) errs.push("options missing");
  const when = new Date(p.scheduledAt);
  if (!Number.isFinite(when.getTime())) errs.push("bad scheduledAt");
  else if (when.getTime() <= Date.now()) errs.push("scheduledAt is not in the future");
  if (platform === "youtube" && meta && meta.format !== "long" && meta.durationSec > 180) errs.push("youtube short too long");
  return errs;
}

const pub = JSON.parse(fs.readFileSync(path.join(ROOT, PUB_REL), "utf-8"));
const videoFile = path.join(ROOT, pub.videoFile);
if (!fs.existsSync(videoFile)) { console.error("Missing video:", videoFile); process.exit(1); }
const meta = probeMedia(videoFile);
meta.format = pub.format || "short";
const qaErrors = [];
if (meta.format === "long") {
  if (meta.width !== 1920 || meta.height !== 1080) qaErrors.push(`video is ${meta.width}x${meta.height}, expected 1920x1080`);
  if (meta.durationSec < 240 || meta.durationSec > 300) qaErrors.push(`duration ${meta.durationSec}s outside 240-300s`);
} else {
  if (meta.width !== 1080 || meta.height !== 1920) qaErrors.push(`video is ${meta.width}x${meta.height}, expected 1080x1920`);
  if (meta.durationSec < 62 || meta.durationSec > 85) qaErrors.push(`duration ${meta.durationSec}s outside 62-85s`);
}
if (!meta.hasAudio) qaErrors.push("no audio stream");
const audioReportPath = path.join(path.dirname(videoFile), "audio_report.json");
if (!fs.existsSync(audioReportPath)) qaErrors.push("audio_report.json missing");
else { const ar = JSON.parse(fs.readFileSync(audioReportPath, "utf-8")); if (ar.passed !== true) qaErrors.push("audio_report not passed"); }
for (const pl of PLATFORMS) {
  if (only && !only.has(pl)) continue;
  const p = pub.platforms[pl];
  if (!p) { qaErrors.push(`${pl}: missing platform config`); continue; }
  qaErrors.push(...validate(pl, p, meta).map((e) => `${pl}: ${e}`));
}
if (qaErrors.length) { console.error("PREFLIGHT FAILED:\n - " + qaErrors.join("\n - ")); process.exit(1); }
console.log(JSON.stringify({ preflight: "ok", episode: pub.episodeId, video: { ...meta, bytes: fs.statSync(videoFile).size }, scheduleDateLocal: pub.scheduleDateLocal, timezone: pub.timezone }));
if (!YES) { console.log("Dry run only. Pass --yes to upload and schedule."); process.exit(0); }

fs.mkdirSync(RECEIPTS, { recursive: true });
const ledger = readLedger();
const media = loadMediaState();
const sha = sha256File(videoFile);

let videoAssetId = media[`${pub.productionId}:video:${sha}`];
if (!videoAssetId) {
  console.log("Uploading video", fs.statSync(videoFile).size, "bytes...");
  const up = await uploadVideo(videoFile, `Almost Got Me ${meta.format === "long" ? "animated long episode" : "animated short"}: ${pub.episodeTitle}`, `agm-${pub.episodeId}`);
  videoAssetId = mediaAssetIdOf(up);
  if (!videoAssetId) throw new Error("No mediaAssetId returned from video upload: " + JSON.stringify(up.data).slice(0, 500));
  media[`${pub.productionId}:video:${sha}`] = videoAssetId;
  saveMediaState(media);
  fs.writeFileSync(path.join(RECEIPTS, `${pub.episodeId}-upload-video.json`), JSON.stringify({ at: new Date().toISOString(), sha256: sha, mediaAssetId: videoAssetId, response: up.data }, null, 2));
} else {
  console.log("Reusing uploaded video asset", videoAssetId);
}

const yt = pub.platforms.youtube;
const coverFile = path.join(ROOT, yt.cover);
const coverSha = sha256File(coverFile);
let ytThumbAssetId = media[`${pub.productionId}:youtube-cover:${coverSha}`];
if (!ytThumbAssetId) {
  ytThumbAssetId = await uploadImage(coverFile, `Almost Got Me ${pub.episodeId} YouTube thumbnail: ${pub.title}`, `agm-${pub.episodeId}-ytcover-${coverSha.slice(0, 16)}`);
  if (!ytThumbAssetId) throw new Error("No mediaAssetId returned from YouTube thumbnail upload");
  media[`${pub.productionId}:youtube-cover:${coverSha}`] = ytThumbAssetId;
  saveMediaState(media);
}
yt.options.youtube.thumbnail = { assetId: ytThumbAssetId };
console.log("YouTube thumbnail asset", ytThumbAssetId);

const results = [];
for (const platform of PLATFORMS) {
  if (only && !only.has(platform)) continue;
  const p = pub.platforms[platform];
  const existingRow = ledger.find((r) => r.episode_id === pub.episodeId && r.platform === platform && ["scheduled", "published"].includes(r.status));
  if (existingRow) { console.log(`${platform}: already in ledger (${existingRow.status}, post ${existingRow.post_id}) — skipping`); results.push({ platform, skipped: true }); continue; }
  try {
    const list = await mcpCall("social_list_posts", { accountId: p.accountId, status: "draft,pending_approval,approved,queued,scheduled,publishing", limit: 100 });
    const posts = Array.isArray(list.data) ? list.data : (list.data?.data || []);
    let post = posts.find((q) => (q.caption && q.caption === p.caption) || (q.title && q.title === p.title)) || null;
    let created = null;
    if (post) {
      console.log(`${platform}: found existing post ${post.id} (${post.status}) — reusing, not creating duplicate`);
    } else {
      const perAccount = { [p.accountId]: { caption: p.caption, ...(platform === "youtube" ? { title: p.title } : {}), options: p.options } };
      const payload = { accounts: [p.accountId], caption: p.caption, mediaAssetIds: [videoAssetId], perAccount, delivery: { mode: "at", at: p.scheduledAt }, idempotencyKey: p.idempotencyKey };
      const res = await mcpCall("social_create_draft", payload);
      created = res.data && res.data.data ? res.data.data : res.data;
      post = created && (created.post || created);
    }
    const postId = post && (post.id || post.postId);
    if (!postId) throw new Error("No post id returned: " + JSON.stringify(created).slice(0, 600));
    const rbRes = await mcpCall("social_get_post", { postId });
    const rb = rbRes.data && rbRes.data.data ? rbRes.data.data : (rbRes.data && rbRes.data.post ? rbRes.data.post : rbRes.data);
    fs.writeFileSync(path.join(RECEIPTS, `${pub.episodeId}-${platform}-create.json`), JSON.stringify({ at: new Date().toISOString(), platform, idempotencyKey: p.idempotencyKey, at: p.scheduledAt, options: p.options, response: created }, null, 2));
    fs.writeFileSync(path.join(RECEIPTS, `${pub.episodeId}-${platform}-readback.json`), JSON.stringify({ at: new Date().toISOString(), platform, response: rb }, null, 2));
    const status = rb?.status || post.status || "unknown";
    const scheduledAt = rb?.scheduledAt || rb?.proposedPublishAt || post.scheduledAt || "";
    const okStatus = ["scheduled", "published", "queued", "processing"].includes(status);
    let notes = created == null ? "recovered existing post" : "aiGenerated=true";
    if (platform === "youtube") notes = `thumbnail=${ytThumbAssetId}; madeForKids=false; containsSyntheticMedia=true`;
    if (platform === "tiktok") notes = `aiGenerated=true; coverMs=${p.options.tiktok.coverMs}`;
    const row = {
      date: pub.scheduleDateLocal, episode_id: pub.episodeId, platform, account_id: p.accountId, post_id: postId,
      idempotency_key: p.idempotencyKey, status, scheduled_at: scheduledAt || p.scheduledAt, media_asset_id: videoAssetId,
      cover: p.cover, created_at: new Date().toISOString(), notes,
    };
    appendLedger(row);
    results.push({ platform, postId, status, scheduledAt: scheduledAt || p.scheduledAt, ok: okStatus });
    console.log(`${platform}: ${status} post=${postId} scheduledAt=${scheduledAt || p.scheduledAt}`);
    if (!okStatus) throw new Error(`${platform}: post landed in status ${status}, expected scheduled`);
  } catch (e) {
    const failedRow = {
      date: pub.scheduleDateLocal, episode_id: pub.episodeId, platform, account_id: p.accountId, post_id: "", idempotency_key: p.idempotencyKey,
      status: "failed", scheduled_at: p.scheduledAt, media_asset_id: videoAssetId, cover: p.cover, created_at: new Date().toISOString(), notes: String(e.message).slice(0, 300),
    };
    appendLedger(failedRow);
    results.push({ platform, ok: false, error: e.message });
    console.error(`${platform}: FAILED — ${e.message}`);
  }
}
const failures = results.filter((r) => r.ok === false);
console.log(JSON.stringify({ done: true, results, failures: failures.length }));
if (failures.length) process.exit(1);
