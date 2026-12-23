#!/usr/bin/env node
// Replace an already-scheduled Almost Got Me episode in place: cancel -> update draft media/copy -> reschedule -> readback -> ledger.
// Usage: node pipeline/replace_episode.mjs episodes/s1e01/publication.json [--yes] [--only=platform,...]
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const args = process.argv.slice(2);
const PUB_REL = args.find((a) => !a.startsWith("--")) || "";
const YES = args.includes("--yes");
const onlyArg = args.find((a) => a.startsWith("--only="));
const only = onlyArg ? new Set(onlyArg.slice(7).split(",").map((s) => s.trim()).filter(Boolean)) : null;
const LEDGER = path.join(ROOT, "operations", "ledger.csv");
const RECEIPTS = path.join(ROOT, "operations", "receipts");
const MEDIA_STATE = path.join(ROOT, "operations", "media.json");
const PLATFORMS = ["facebook", "instagram", "tiktok", "youtube"];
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
  const records = []; let row = [], cur = "", quote = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quote) { if (ch === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') quote = false; else cur += ch; }
    else if (ch === '"') quote = true;
    else if (ch === ",") { row.push(cur); cur = ""; }
    else if (ch === "\n") { row.push(cur); cur = ""; records.push(row); row = []; }
    else cur += ch;
  }
  if (cur.length || row.length) { row.push(cur); records.push(row); }
  const [header, ...body] = records;
  return body.map((r) => { const o = {}; header.forEach((h, i) => (o[h] = r[i] ?? "")); return o; });
}
function csvCell(v) { const s = String(v ?? ""); return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }
function writeLedger(rows) {
  const cols = LEDGER_HEADER.split(",");
  fs.writeFileSync(LEDGER, [cols.join(","), ...rows.map((r) => cols.map((c) => csvCell(r[c])).join(","))].join("\n") + "\n");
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
    return { data: r.data, meta, sha };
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
  return { data: fin.data, meta, sha };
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
const unwrap = (res) => { const d = res.data && res.data.data ? res.data.data : res.data; return d && d.post ? d.post : d; };

if (!PUB_REL) { console.error("usage: node pipeline/replace_episode.mjs <publication.json> [--yes] [--only=platform,...]"); process.exit(1); }
const pub = JSON.parse(fs.readFileSync(path.join(ROOT, PUB_REL), "utf-8"));
const videoFile = path.join(ROOT, pub.videoFile);
if (!fs.existsSync(videoFile)) { console.error("Missing video:", videoFile); process.exit(1); }
const meta = probeMedia(videoFile);
const qaErrors = [];
if (meta.width !== 1080 || meta.height !== 1920) qaErrors.push(`video is ${meta.width}x${meta.height}, expected 1080x1920`);
if (meta.durationSec < 62 || meta.durationSec > 85) qaErrors.push(`duration ${meta.durationSec}s outside 62-85s`);
if (!meta.hasAudio) qaErrors.push("no audio stream");
const audioReportPath = path.join(path.dirname(videoFile), "audio_report.json");
if (!fs.existsSync(audioReportPath)) qaErrors.push("audio_report.json missing");
else { const ar = JSON.parse(fs.readFileSync(audioReportPath, "utf-8")); if (ar.passed !== true) qaErrors.push("audio_report not passed"); }
const ledger = readLedger();
for (const pl of PLATFORMS) {
  if (only && !only.has(pl)) continue;
  const p = pub.platforms[pl];
  if (!p) { qaErrors.push(`${pl}: missing platform config`); continue; }
  if (!p.cover || !fs.existsSync(path.join(ROOT, p.cover))) qaErrors.push(`${pl}: cover missing`);
  const row = ledger.find((r) => r.episode_id === pub.episodeId && r.platform === pl && ["scheduled", "published"].includes(r.status));
  if (!row || !row.post_id) qaErrors.push(`${pl}: no scheduled post in ledger to replace`);
  else if (new Date(p.scheduledAt).getTime() <= Date.now()) qaErrors.push(`${pl}: scheduledAt is not in the future`);
}
if (qaErrors.length) { console.error("PREFLIGHT FAILED:\n - " + qaErrors.join("\n - ")); process.exit(1); }
const targets = PLATFORMS.filter((pl) => !only || only.has(pl)).map((pl) => {
  const row = ledger.find((r) => r.episode_id === pub.episodeId && r.platform === pl && ["scheduled", "published"].includes(r.status));
  return { platform: pl, postId: row.post_id, oldAsset: row.media_asset_id, scheduledAt: pub.platforms[pl].scheduledAt, cover: pub.platforms[pl].cover };
});
console.log(JSON.stringify({ preflight: "ok", episode: pub.episodeId, mode: "replace-in-place", video: { ...meta, bytes: fs.statSync(videoFile).size }, scheduleDateLocal: pub.scheduleDateLocal, timezone: pub.timezone, targets }));
if (!YES) { console.log("Dry run only. Pass --yes to cancel, update, and reschedule existing posts."); process.exit(0); }

fs.mkdirSync(RECEIPTS, { recursive: true });
const media = loadMediaState();
const sha = sha256File(videoFile);
const v2Key = `${pub.productionId}:video:v2:${sha}`;
let newVideoAssetId = media[v2Key];
if (!newVideoAssetId) {
  console.log("Uploading v2 video", fs.statSync(videoFile).size, "bytes...");
  const up = await uploadVideo(videoFile, `Almost Got Me animated short (v2 remake): ${pub.episodeTitle}`, `agm-${pub.episodeId}-v2`);
  newVideoAssetId = mediaAssetIdOf(up);
  if (!newVideoAssetId) throw new Error("No mediaAssetId returned from video upload");
  media[v2Key] = newVideoAssetId; saveMediaState(media);
  fs.writeFileSync(path.join(RECEIPTS, `${pub.episodeId}-upload-video-v2.json`), JSON.stringify({ at: new Date().toISOString(), sha256: sha, mediaAssetId: newVideoAssetId, response: up.data }, null, 2));
} else { console.log("Reusing uploaded v2 video asset", newVideoAssetId); }

const yt = pub.platforms.youtube;
if (yt && (!only || only.has("youtube"))) {
  const coverFile = path.join(ROOT, yt.cover);
  const coverSha = sha256File(coverFile);
  let thumbId = media[`${pub.productionId}:youtube-cover:v2:${coverSha}`];
  if (!thumbId) {
    thumbId = await uploadImage(coverFile, `Almost Got Me ${pub.episodeId} v2 YouTube thumbnail: ${yt.title}`, `agm-${pub.episodeId}-v2-ytcover-${coverSha.slice(0, 16)}`);
    if (!thumbId) throw new Error("No mediaAssetId returned from YouTube thumbnail upload");
    media[`${pub.productionId}:youtube-cover:v2:${coverSha}`] = thumbId; saveMediaState(media);
  }
  yt.options.youtube.thumbnail = { assetId: thumbId };
  console.log("YouTube v2 thumbnail asset", thumbId);
}

const RUN_STAMP = new Date().toISOString().replace(/[-:.TZ]/g, "");
const results = [];
const rows = readLedger();
for (const t of targets) {
  const pl = t.platform, p = pub.platforms[pl];
  const base = `${p.idempotencyKey || `agm-${pub.episodeId}-${pl}-${pub.scheduleDateLocal}`}-v2-${RUN_STAMP}`;
  const rec = { at: new Date().toISOString(), platform: pl, postId: t.postId, oldMediaAssetId: t.oldAsset, newMediaAssetId: newVideoAssetId };
  try {
    const before = unwrap(await mcpCall("social_get_post", { postId: t.postId }));
    rec.before = { status: before?.status, scheduledAt: before?.scheduledAt || before?.proposedPublishAt };
    if (!before || !["scheduled", "draft"].includes(before.status)) throw new Error(`post ${t.postId} is ${before?.status}, expected scheduled or draft`);
    if (before.status === "scheduled") {
      rec.cancel = (await mcpCall("social_cancel_post", { postId: t.postId, idempotencyKey: `${base}-cancel-${pl}` })).data;
      console.log(`${pl}: cancelled to draft`);
    } else console.log(`${pl}: already draft, resuming`);
    const perAccount = { [p.accountId]: { caption: p.caption, ...(pl === "youtube" ? { title: p.title } : {}), options: p.options } };
    rec.update = (await mcpCall("social_update_draft", { postId: t.postId, mediaAssetIds: [newVideoAssetId], caption: p.caption, ...(pl === "youtube" ? { title: p.title } : {}), perAccount, idempotencyKey: `${base}-update-${pl}` })).data;
    console.log(`${pl}: draft updated with v2 media and copy`);
    rec.schedule = (await mcpCall("social_schedule_post", { postId: t.postId, at: p.scheduledAt, mode: "at", idempotencyKey: `${base}-schedule-${pl}` })).data;
    const rb = unwrap(await mcpCall("social_get_post", { postId: t.postId }));
    rec.readback = rb;
    fs.writeFileSync(path.join(RECEIPTS, `${pub.episodeId}-${pl}-replace.json`), JSON.stringify(rec, null, 2));
    const status = rb?.status || "unknown";
    const scheduledAt = rb?.scheduledAt || rb?.proposedPublishAt || p.scheduledAt;
    const okStatus = status === "scheduled";
    const row = rows.find((r) => r.episode_id === pub.episodeId && r.platform === pl && r.post_id === t.postId);
    if (row) {
      row.status = status; row.scheduled_at = scheduledAt; row.media_asset_id = newVideoAssetId; row.cover = p.cover;
      row.notes = `v2 remake; replaced in place (cancel-update-reschedule); ${pl === "youtube" ? `thumbnail=${p.options.youtube.thumbnail.assetId}; madeForKids=false; containsSyntheticMedia=true` : (pl === "tiktok" ? `aiGenerated=true; coverMs=${p.options.tiktok.coverMs}` : "aiGenerated=true")}`;
      writeLedger(rows);
    } else throw new Error("ledger row not found during update");
    results.push({ platform: pl, postId: t.postId, status, scheduledAt, newMediaAssetId: newVideoAssetId, ok: okStatus });
    console.log(`${pl}: ${status} post=${t.postId} scheduledAt=${scheduledAt}`);
    if (!okStatus) throw new Error(`${pl}: status ${status}, expected scheduled`);
  } catch (e) {
    rec.error = String(e.message || e);
    fs.writeFileSync(path.join(RECEIPTS, `${pub.episodeId}-${pl}-replace.json`), JSON.stringify(rec, null, 2));
    results.push({ platform: pl, postId: t.postId, ok: false, error: rec.error });
    console.error(`${pl}: FAILED — ${rec.error}`);
  }
}
const failures = results.filter((r) => r.ok === false);
console.log(JSON.stringify({ done: true, mode: "replace-in-place", results, failures: failures.length }));
if (failures.length) process.exit(1);
