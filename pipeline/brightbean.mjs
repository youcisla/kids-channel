#!/usr/bin/env node
/**
 * Brightbean MCP client for the kids-channel posting pipeline.
 *
 * Connection config is read from ~/.claude.json (project FFPmeg-n8n -> mcpServers.brightbean)
 * so no token is duplicated in this repository.
 *
 * Mutating commands (upload / draft / schedule / publish / post-at / post-now) are DRY-RUN
 * unless `--yes` is passed. Read commands (accounts / posts / categories) always run.
 *
 * Examples:
 *   node pipeline/brightbean.mjs accounts
 *   node pipeline/brightbean.mjs posts --limit 10
 *   node pipeline/brightbean.mjs post-at projects/rainbow-fruit-dance/meta.json --at 2026-12-22T10:00:00+01:00
 *   node pipeline/brightbean.mjs post-at projects/rainbow-fruit-dance/meta.json --at 2026-12-22T10:00:00+01:00 --yes
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";

const args = process.argv.slice(2);
const cmd = args[0];
const YES = args.includes("--yes");
const getOpt = (name, def = null) => {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : def;
};

function loadConfig() {
  const p = path.join(os.homedir(), ".claude.json");
  const c = JSON.parse(fs.readFileSync(p, "utf-8"));
  const projects = c.projects || {};
  for (const key of Object.keys(projects)) {
    const bb = projects[key] && projects[key].mcpServers && projects[key].mcpServers.brightbean;
    if (bb && bb.url) return bb;
  }
  throw new Error("Brightbean MCP config not found in ~/.claude.json (looked for projects[*].mcpServers.brightbean)");
}

const CFG = loadConfig();
let rpcId = 1;

async function mcpCall(name, toolArgs = {}) {
  const res = await fetch(CFG.url, {
    method: "POST",
    headers: { ...(CFG.headers || {}), "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: rpcId++, method: "tools/call", params: { name, arguments: toolArgs } }),
  });
  const ct = res.headers.get("content-type") || "";
  const raw = await res.text();
  let payload;
  if (ct.includes("text/event-stream")) {
    const lines = raw.split(/\r?\n/).filter((l) => l.startsWith("data:"));
    payload = JSON.parse(lines[lines.length - 1].slice(5).trim());
  } else {
    payload = JSON.parse(raw);
  }
  if (payload.error) throw new Error(`MCP error for ${name}: ${payload.error.message || JSON.stringify(payload.error)}`);
  const content = (payload.result && payload.result.content) || [];
  const texts = content.filter((c) => c.type === "text").map((c) => c.text);
  const isError = payload.result && payload.result.isError;
  // Brightbean usually returns [human summary, json]
  let data = null;
  for (let i = texts.length - 1; i >= 0 && data === null; i--) {
    try {
      data = JSON.parse(texts[i]);
    } catch {}
  }
  if (isError) throw new Error(`Tool ${name} failed: ${texts.join(" ").slice(0, 600)}`);
  return { texts, data };
}

const idem = (prefix) => `${prefix}-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
const log = (...a) => console.log(...a);

function probeMedia(file) {
  const out = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:format=duration", "-of", "json", file], { encoding: "utf-8" });
  const j = JSON.parse(out);
  const s = (j.streams && j.streams[0]) || {};
  return { width: Number(s.width), height: Number(s.height), durationSec: Number(j.format && j.format.duration) };
}

async function uploadVideo(file) {
  if (!fs.existsSync(file)) throw new Error(`media not found: ${file}`);
  const size = fs.statSync(file).size;
  const meta = probeMedia(file);
  const altText = `Tiny Encounters kids cartoon short (${path.basename(file)})`;
  if (size <= 14 * 1024 * 1024) {
    // small file: single base64 call (schema caps base64 at ~20MB)
    const bytesBase64 = fs.readFileSync(file).toString("base64");
    const r = await mcpCall("social_upload_media", { mediaType: "video", bytesBase64, altText, idempotencyKey: idem("upload") });
    return { ...r.data, ...meta };
  }
  // large file: presigned multipart upload
  const start = await mcpCall("social_request_media_upload", { mediaType: "video", sizeBytes: size, altText, idempotencyKey: idem("req") });
  const d = start.data || {};
  const uploadId = d.uploadId || d.mediaAssetId || d.id;
  if (!uploadId) throw new Error("social_request_media_upload returned no uploadId: " + JSON.stringify(d).slice(0, 400));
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
        if (!batch.length) throw new Error("social_sign_upload_parts returned no urls");
      }
      const item = batch.shift();
      const url = typeof item === "string" ? item : item.url || item.uploadUrl;
      const partNumber = typeof item === "string" ? next : Number(item.partNumber || item.part || next);
      const range = typeof item === "string" ? null : item.range || item.rangeStart || null;
      // each presigned part covers an equal chunk except the last
      const chunkSize = Math.ceil(size / partCount);
      const startByte = range != null ? Number(range) : (partNumber - 1) * chunkSize;
      const len = Math.min(chunkSize, size - startByte);
      const buf = Buffer.alloc(len);
      fs.readSync(fd, buf, 0, len, startByte);
      const put = await fetch(url, { method: "PUT", body: buf });
      if (!put.ok) throw new Error(`PUT part ${partNumber} failed: ${put.status} ${await put.text()}`);
      const etag = (put.headers.get("etag") || "").replace(/"/g, "");
      parts.push({ partNumber, etag });
      next = partNumber + 1;
    }
  } finally {
    fs.closeSync(fd);
  }
  const fin = await mcpCall("social_finalize_media_upload", { uploadId, parts, durationSec: meta.durationSec, width: meta.width, height: meta.height, idempotencyKey: idem("fin") });
  return { ...fin.data, ...meta };
}

function buildPostPayload(meta, mediaAssetId, accountIds) {
  const accounts = accountIds && accountIds.length ? accountIds : Object.values(meta.targets || {}).flat();
  if (!accounts.length) throw new Error("No target accounts enabled in meta.json targets");
  const perAccount = {};
  const platformByAccount = {};
  for (const [platform, ids] of Object.entries(meta.targets || {})) {
    for (const id of ids) platformByAccount[id] = platform;
  }
  for (const id of accounts) {
    const platform = platformByAccount[id];
    const pp = (meta.perPlatform && meta.perPlatform[platform]) || {};
    perAccount[id] = { options: pp.options || {} };
    if (pp.caption) perAccount[id].caption = pp.caption;
  }
  const ytIds = new Set(meta.targets && meta.targets.youtube ? meta.targets.youtube : []);
  for (const id of ytIds) {
    if (!accounts.includes(id)) continue;
    perAccount[id].title = meta.title;
    perAccount[id].options = {
      youtube: {
        privacyStatus: (meta.youtube && meta.youtube.privacyStatus) || "public",
        madeForKids: Boolean(meta.youtube && meta.youtube.madeForKids),
        containsSyntheticMedia: Boolean(meta.youtube && meta.youtube.containsSyntheticMedia),
        categoryId: (meta.youtube && meta.youtube.categoryId) || "27",
        tags: meta.tags || [],
      },
    };
  }
  const payload = {
    accounts,
    caption: meta.shortCaption || meta.description || "",
    title: meta.title,
    mediaAssetIds: [mediaAssetId],
    perAccount,
  };
  if (meta.youtube && meta.youtube.firstComment) payload.firstComment = meta.youtube.firstComment;
  return payload;
}

async function main() {
  if (!cmd || cmd === "--help" || cmd === "help") {
    log(`Brightbean CLI (dry-run unless --yes)\n\nCommands:\n  accounts\n  posts [--limit N] [--status s]\n  categories <youtubeAccountId>\n  upload <file.mp4> [--yes]\n  post-at <meta.json> --at <ISO time with offset> [--accounts id1,id2] [--yes]\n  post-now <meta.json> [--accounts id1,id2] [--yes]\n`);
    return;
  }

  if (cmd === "accounts") {
    const r = await mcpCall("social_list_accounts", {});
    for (const a of (r.data && r.data.data) || []) log(`${a.platform.padEnd(10)} ${String(a.handle).padEnd(18)} ${a.id}  ${a.status}`);
    return;
  }

  if (cmd === "posts") {
    const r = await mcpCall("social_list_posts", { limit: Number(getOpt("--limit", "10")), ...(getOpt("--status") ? { status: getOpt("--status") } : {}) });
    for (const p of (r.data && r.data.data) || []) {
      log(`${p.id} [${p.status}] ${p.scheduledAt || p.publishedAt || ""} ${String(p.title || p.caption || "").slice(0, 60)}`);
      for (const c of p.channels || []) log(`    - ${c.platform} @${c.handle}: ${c.status}${c.error ? " ERROR " + c.error : ""}`);
    }
    return;
  }

  if (cmd === "categories") {
    const r = await mcpCall("social_list_youtube_categories", { accountId: args[1] });
    log((r.data && r.data.categories ? r.data.categories : []).map((c) => `${c.id}: ${c.title}`).join("\n"));
    return;
  }

  if (cmd === "upload") {
    const file = path.resolve(args[1]);
    if (!YES) return log(`[dry-run] would upload ${file} (${(fs.statSync(file).size / 1048576).toFixed(1)} MB) to the Brightbean media library`);
    const r = await uploadVideo(file);
    log(JSON.stringify(r, null, 2));
    return;
  }

  if (cmd === "post-now" || cmd === "post-at") {
    const metaPath = path.resolve(args[1]);
    const meta = JSON.parse(fs.readFileSync(metaPath, "utf-8"));
    const aspect = args.includes("--landscape") ? "16:9" : "9:16";
    const videoFile = path.resolve(path.dirname(metaPath), meta.video[aspect]);
    const at = getOpt("--at");
    const accounts = getOpt("--accounts") ? getOpt("--accounts").split(",").map((s) => s.trim()) : null;
    if (cmd === "post-at" && !at) throw new Error("--at <ISO time with offset> is required for post-at");
    if (!YES) {
      log(`[dry-run] ${cmd}: ${meta.title}`);
      log(`  video   : ${videoFile} (${(fs.statSync(videoFile).size / 1048576).toFixed(1)} MB, ${aspect})`);
      log(`  accounts: ${(accounts || Object.values(meta.targets || {}).flat()).join(", ")}`);
      if (at) log(`  at      : ${at}`);
      log("  (pass --yes to actually upload, draft and schedule/publish)");
      return;
    }
    log("1/3 uploading video...");
    const up = await uploadVideo(videoFile);
    const mediaAssetId = up.mediaAssetId || up.id || up.assetId;
    if (!mediaAssetId) throw new Error("upload returned no mediaAssetId: " + JSON.stringify(up).slice(0, 500));
    log("  mediaAssetId:", mediaAssetId);
    log("2/3 creating draft...");
    const payload = buildPostPayload(meta, mediaAssetId, accounts);
    const draft = await mcpCall("social_create_draft", payload);
    const postId = draft.data && (draft.data.id || draft.data.postId || (draft.data.data && draft.data.data.id));
    if (!postId) throw new Error("create_draft returned no post id: " + JSON.stringify(draft.data).slice(0, 500));
    log("  postId:", postId);
    if (cmd === "post-at") {
      log("3/3 scheduling for", at);
      const sch = await mcpCall("social_schedule_post", { postId, mode: "at", at, idempotencyKey: idem("sched") });
      log(JSON.stringify(sch.data, null, 2).slice(0, 1200));
    } else {
      log("3/3 publishing now");
      const pub = await mcpCall("social_publish_now", { postId, idempotencyKey: idem("pub") });
      log(JSON.stringify(pub.data, null, 2).slice(0, 1200));
    }
    return;
  }

  throw new Error(`Unknown command: ${cmd}`);
}

main().catch((e) => {
  console.error("ERROR:", e.message);
  process.exit(1);
});
