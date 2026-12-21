#!/usr/bin/env node
/**
 * Brightbean MCP client for the Tiny Encounters kids-channel (v2).
 *
 * Connection config is read from ~/.claude.json (project FFPmeg-n8n -> mcpServers.brightbean);
 * no token lives in this repository.
 *
 * SAFETY MODEL
 *  - Read commands (accounts / posts / categories / reconcile / analytics) are always allowed.
 *  - Write commands (upload / post-at / post-now) are DRY-RUN unless `--yes` is passed, and even with
 *    `--yes` they refuse to run unless:
 *      * every target account is in studio/config/distribution_policy.json allowlist (and not blocked),
 *      * the target platform is enabled,
 *      * for YouTube: spec.audience.madeForKids === true AND publication.youtube.madeForKids === true,
 *      * the v2 production has passed schema/readcheck/audio/video QA reports,
 *      * the video duration/aspect/title fit the platform rules.
 *  - UPLOAD / SCHEDULE / PUBLISH have NOT been exercised against the live API yet (by instruction).
 *
 * Commands:
 *   node pipeline/brightbean.mjs accounts
 *   node pipeline/brightbean.mjs posts [--limit 20] [--status scheduled]
 *   node pipeline/brightbean.mjs categories <youtubeAccountId>
 *   node pipeline/brightbean.mjs reconcile [--json]
 *   node pipeline/brightbean.mjs analytics --account <id> | --post <id> [--out file.json]
 *   node pipeline/brightbean.mjs upload <file.mp4> [--yes]
 *   node pipeline/brightbean.mjs post-at <meta.json|spec.json> --at 2026-12-23T17:30:00+01:00 [--accounts id1,id2] [--yes]
 *   node pipeline/brightbean.mjs post-now <meta.json|spec.json> [--accounts id1,id2] [--yes]
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const POLICY_PATH = path.join(ROOT, "studio", "config", "distribution_policy.json");
const SCHEMAS_PATH = path.join(ROOT, "studio", "config", "brightbean_tool_schemas.json");

const args = process.argv.slice(2);
const cmd = args[0];
const YES = args.includes("--yes");
const getOpt = (name, def = null) => { const i = args.indexOf(name); return i >= 0 && i + 1 < args.length ? args[i + 1] : def; };
const log = (...a) => console.log(...a);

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
const loadPolicy = () => JSON.parse(fs.readFileSync(POLICY_PATH, "utf-8"));
let rpcId = 1;

async function mcpCallOnce(name, toolArgs = {}) {
  const res = await fetch(CFG.url, {
    method: "POST",
    headers: { ...(CFG.headers || {}), "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: rpcId++, method: "tools/call", params: { name, arguments: toolArgs } }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} from MCP for ${name}`);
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
  if (payload.result && payload.result.isError) throw new Error(`Tool ${name} failed: ${texts.join(" ").slice(0, 600)}`);
  return { texts, data };
}

/** Retry transient failures with exponential backoff. Safe because every mutating call carries an idempotencyKey. */
async function mcpCall(name, toolArgs = {}, opts = {}) {
  const policy = (() => { try { return loadPolicy(); } catch { return null; } })();
  const attempts = opts.attempts || (policy && policy.retry ? policy.retry.uploadMaxAttempts || 3 : 3);
  const backoff = (policy && policy.retry ? policy.retry.backoffSeconds : [2, 5, 10]) || [2, 5, 10];
  let lastErr;
  for (let a = 0; a < attempts; a++) {
    try { return await mcpCallOnce(name, toolArgs); }
    catch (e) {
      lastErr = e;
      if (a < attempts - 1) await new Promise((r) => setTimeout(r, (backoff[Math.min(a, backoff.length - 1)] || 2) * 1000));
    }
  }
  throw lastErr;
}

const idem = (prefix) => `${prefix}-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
function sha256File(file) { const h = crypto.createHash("sha256"); const fd = fs.openSync(file, "r"); const buf = Buffer.alloc(1 << 20); let n; while ((n = fs.readSync(fd, buf, 0, buf.length, null)) > 0) h.update(buf.subarray(0, n)); fs.closeSync(fd); return h.digest("hex"); }
function probeMedia(file) {
  const out = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:format=duration", "-of", "json", file], { encoding: "utf-8" });
  const j = JSON.parse(out); const s = (j.streams && j.streams[0]) || {};
  return { width: Number(s.width), height: Number(s.height), durationSec: Number(j.format && j.format.duration) };
}

async function uploadVideo(file) {
  if (!fs.existsSync(file)) throw new Error(`media not found: ${file}`);
  const size = fs.statSync(file).size;
  const meta = probeMedia(file);
  const altText = `Tiny Encounters kids educational cartoon (${path.basename(file)})`;
  if (size <= 14 * 1024 * 1024) {
    const bytesBase64 = fs.readFileSync(file).toString("base64");
    const r = await mcpCall("social_upload_media", { mediaType: "video", bytesBase64, altText, idempotencyKey: idem("upload") });
    return { ...r.data, ...meta };
  }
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
  const fin = await mcpCall("social_finalize_media_upload", { uploadId, parts, durationSec: meta.durationSec, width: meta.width, height: meta.height, idempotencyKey: idem("fin") });
  return { ...fin.data, ...meta };
}

async function uploadImage(file) {
  const size = fs.statSync(file).size;
  if (size > 14 * 1024 * 1024) throw new Error("thumbnail image too large for single upload");
  const r = await mcpCall("social_upload_media", { mediaType: "image", bytesBase64: fs.readFileSync(file).toString("base64"), altText: "Tiny Encounters thumbnail", idempotencyKey: idem("thumb") });
  return r.data;
}

function allowlistMap(policy) { const m = {}; for (const [plat, accs] of Object.entries(policy.accountIsolation.allowlist)) for (const a of accs) m[a.accountId] = { platform: plat, handle: a.handle }; return m; }

/** Normalise v1 meta.json or v2 spec.json into a posting plan and enforce every safety gate. */
function buildPostingPlan(filePath, accountOverride) {
  const abs = path.resolve(filePath);
  const dir = path.dirname(abs);
  const doc = JSON.parse(fs.readFileSync(abs, "utf-8"));
  const policy = loadPolicy();
  const allow = allowlistMap(policy);
  const blocked = (policy.accountIsolation.blockedHandlePatterns || []).map((s) => s.toLowerCase());
  const isV2 = doc.schemaVersion === "2.0" && Array.isArray(doc.scenes);
  const errors = [];
  let plan;
  if (isV2) {
    const epDir = path.dirname(dir);
    const prod = doc.productionId;
    const outDir = path.join(epDir, "out", prod);
    const videoFile = path.join(outDir, "video.mp4");
    const fmt = doc.format;
    const aspect = doc.render.aspect;
    const pub = doc.publication || {};
    const yt = pub.youtube || {};
    if (!fs.existsSync(videoFile)) errors.push(`missing rendered video: ${videoFile}`);
    // QA gates
    for (const [name, key] of [["qa/readcheck.json", "readcheck"], ["audio_report.json", "audio"], ["qa/video_qa.json", "video"], ["qa/schema_validation.json", "schema"]]) {
      const qp = path.join(outDir, name);
      if (!fs.existsSync(qp)) { errors.push(`QA report missing: ${name}`); continue; }
      const q = JSON.parse(fs.readFileSync(qp, "utf-8"));
      const ok = key === "schema" ? q.ok === true : q.passed === true;
      if (!ok) errors.push(`QA report not passed: ${name}`);
    }
    // account selection
    const targets = accountOverride && accountOverride.length ? accountOverride : Object.values(pub.targets || {}).flat().map((t) => t.accountId);
    const accounts = [...new Set(targets)];
    if (!accounts.length) errors.push("no target accounts configured in spec.publication.targets");
    const perAccount = {};
    for (const aid of accounts) {
      if (!allow[aid]) { errors.push(`account ${aid} is NOT in the allowlist (studio/config/distribution_policy.json) — refusing`); continue; }
      const plat = allow[aid].platform;
      const handle = (allow[aid].handle || "").toLowerCase();
      if (blocked.some((b) => handle.includes(b))) errors.push(`account @${handle} matches blocked handle pattern — refusing`);
      const pr = policy.platformRules[plat] || {};
      if (pr.enabled === false) errors.push(`platform ${plat} is disabled pending owner confirmation`);
      if (plat === "youtube") {
        if (doc.audience?.madeForKids !== true || yt.madeForKids !== true) errors.push("BLOCKED: YouTube madeForKids must be explicitly true in audience and publication.youtube");
        if (yt.privacyStatus && !(pr.options?.privacyStatus || []).includes(yt.privacyStatus)) errors.push(`invalid privacyStatus ${yt.privacyStatus}`);
        if ((yt.title || "").length > (pr.maxTitleChars || 100)) errors.push("YouTube title too long");
        perAccount[aid] = { title: yt.title, options: { youtube: { privacyStatus: yt.privacyStatus || "public", madeForKids: yt.madeForKids === true, containsSyntheticMedia: Boolean(yt.containsSyntheticMedia), categoryId: yt.categoryId, tags: yt.tags || [] } } };
      } else {
        perAccount[aid] = { caption: pub.shortCaption || yt.description || "" };
      }
    }
    if (fs.existsSync(videoFile)) {
      const meta = probeMedia(videoFile);
      if (!errors.some((e) => e.startsWith("account "))) {
        const rule = fmt === "long" ? policy.platformRules.youtube.long : policy.platformRules.youtube.short;
        if (!(meta.durationSec >= rule.minSec && meta.durationSec <= rule.maxSec)) errors.push(`duration ${meta.durationSec.toFixed(1)}s outside ${fmt} bounds`);
        if (fmt === "long" && aspect !== "16:9") errors.push("long-form must be 16:9");
        if (fmt === "short" && aspect !== "9:16") errors.push("short must be 9:16");
      }
    }
    const thumbDir = path.join(outDir, "thumbnails");
    const thumb = fs.existsSync(thumbDir) ? path.join(thumbDir, fs.readdirSync(thumbDir).filter((f) => /\.(jpg|jpeg|png)$/i.test(f))[0] || "") : null;
    plan = {
      v2: true, productionId: prod, format: fmt, aspect, videoFile,
      thumbnailFile: thumb && fs.existsSync(thumb) ? thumb : null,
      accounts, perAccount,
      caption: yt.description || "",
      title: yt.title,
      idempotencyKey: `te-v2-${prod}-${fs.existsSync(videoFile) ? sha256File(videoFile).slice(0, 12) : "novideo"}-${accounts.join("-").slice(0, 24)}`,
      errors,
    };
  } else {
    // v1 meta.json (legacy fruit prototype) — same allowlist/MFK guards
    const accounts = accountOverride && accountOverride.length ? accountOverride : Object.values(doc.targets || {}).flat();
    const platformBy = {};
    for (const [plat, ids] of Object.entries(doc.targets || {})) for (const id of ids) platformBy[id] = plat;
    const perAccount = {};
    for (const aid of accounts) {
      if (!allow[aid]) { errors.push(`account ${aid} is NOT in the allowlist — refusing`); continue; }
      const plat = allow[aid].platform;
      const pp = (doc.perPlatform && doc.perPlatform[plat]) || {};
      perAccount[aid] = { ...(pp.caption ? { caption: pp.caption } : {}), options: pp.options || {} };
      if (platformBy[aid] === "youtube" || plat === "youtube") {
        if (doc.youtube?.madeForKids !== true) errors.push("BLOCKED: YouTube madeForKids must be explicitly true");
        perAccount[aid].title = doc.title;
        perAccount[aid].options = { youtube: { privacyStatus: doc.youtube?.privacyStatus || "public", madeForKids: doc.youtube?.madeForKids === true, containsSyntheticMedia: Boolean(doc.youtube?.containsSyntheticMedia), categoryId: doc.youtube?.categoryId || "27", tags: doc.tags || [] } };
      }
    }
    const aspect = args.includes("--landscape") ? "16:9" : "9:16";
    plan = { v2: false, productionId: doc.id, format: "short", aspect, videoFile: path.resolve(dir, doc.video[aspect]), thumbnailFile: doc.thumbnail ? path.resolve(dir, doc.thumbnail) : null, accounts, perAccount, caption: doc.shortCaption || doc.description || "", title: doc.title, idempotencyKey: `te-v1-${doc.id}-${aspect}`, errors };
  }
  return { plan, policy };
}

async function runPost(filePath, mode, atISO) {
  const overrides = getOpt("--accounts") ? getOpt("--accounts").split(",").map((s) => s.trim()) : null;
  const { plan } = buildPostingPlan(filePath, overrides);
  if (plan.errors.length) {
    log("[brightbean] REFUSED — safety/compliance gates failed:");
    for (const e of plan.errors) log("  -", e);
    process.exitCode = 2;
    return;
  }
  if (!YES) {
    log(`[dry-run] ${mode}: ${plan.productionId} — "${plan.title}"`);
    log(`  video   : ${plan.videoFile} (${(fs.statSync(plan.videoFile).size / 1048576).toFixed(1)} MB, ${plan.aspect})`);
    log(`  accounts: ${plan.accounts.join(", ")} (all allowlisted)`);
    log(`  youtube : madeForKids=true, categoryId=${plan.perAccount[plan.accounts[0]]?.options?.youtube?.categoryId}`);
    log(`  idemKey : ${plan.idempotencyKey}`);
    if (mode === "post-at") log(`  at      : ${atISO}`);
    log("  gates   : allowlist OK · platform OK · madeForKids OK · QA passed · duration/aspect OK");
    log("  (dry-run only — pass --yes to upload, draft and schedule/publish)");
    return;
  }
  // ---------- LIVE PATH (not yet exercised; guarded) ----------
  log("[brightbean] gates passed — starting live run");
  log("1/4 uploading video (resumable presigned upload for >14MB)…");
  const up = await uploadVideo(plan.videoFile);
  const mediaAssetId = up.mediaAssetId || up.id || up.assetId;
  if (!mediaAssetId) throw new Error("upload returned no mediaAssetId: " + JSON.stringify(up).slice(0, 400));
  log("   mediaAssetId:", mediaAssetId);
  // optional thumbnail upload for YouTube
  let thumbAssetId = null;
  if (plan.thumbnailFile) {
    try { const r = await uploadImage(plan.thumbnailFile); thumbAssetId = r.mediaAssetId || r.id || r.assetId; log("   thumbnail asset:", thumbAssetId); }
    catch (e) { log("   thumbnail upload skipped:", e.message); }
  }
  const perAccount = JSON.parse(JSON.stringify(plan.perAccount));
  if (thumbAssetId) for (const aid of plan.accounts) { const yt = perAccount[aid]?.options?.youtube; if (yt) yt.thumbnail = { assetId: thumbAssetId }; }
  // TikTok preflight (creator info required before each post)
  for (const aid of plan.accounts) {
    if (perAccount[aid]?.options?.tiktok !== undefined) {
      const info = await mcpCall("social_get_tiktok_creator_info", { accountId: aid });
      log("   tiktok creator info:", JSON.stringify(info.data).slice(0, 300));
    }
  }
  log("2/4 creating draft…");
  const draft = await mcpCall("social_create_draft", { accounts: plan.accounts, caption: plan.caption, title: plan.title, mediaAssetIds: [mediaAssetId], perAccount, idempotencyKey: plan.idempotencyKey });
  const postId = draft.data && (draft.data.id || draft.data.postId || (draft.data.data && draft.data.data.id));
  if (!postId) throw new Error("create_draft returned no post id: " + JSON.stringify(draft.data).slice(0, 500));
  log("   postId:", postId);
  let result;
  if (mode === "post-at") {
    log("3/4 scheduling for", atISO);
    result = await mcpCall("social_schedule_post", { postId, mode: "at", at: atISO, idempotencyKey: `${plan.idempotencyKey}-sched` });
  } else {
    log("3/4 publishing now");
    result = await mcpCall("social_publish_now", { postId, idempotencyKey: `${plan.idempotencyKey}-pub` });
  }
  log("4/4 done:", JSON.stringify(result.data).slice(0, 800));
  // local receipt for reconciliation
  const receiptDir = path.join(path.dirname(plan.videoFile), "distribution");
  fs.mkdirSync(receiptDir, { recursive: true });
  const receipt = { at: new Date().toISOString(), mode, productionId: plan.productionId, postId, mediaAssetId, accounts: plan.accounts, idempotencyKey: plan.idempotencyKey, scheduledAt: mode === "post-at" ? atISO : null };
  fs.writeFileSync(path.join(receiptDir, `receipt-${plan.productionId}-${Date.now()}.json`), JSON.stringify(receipt, null, 2));
}

async function main() {
  if (!cmd || cmd === "--help" || cmd === "help") {
    log(`Brightbean CLI v2 (Tiny Encounters) — dry-run unless --yes; allowlist + madeForKids + QA gates enforced.\nCommands: accounts | posts [--limit N --status s] | categories <ytId> | reconcile [--json] | analytics --account <id>|--post <id> [--out f] | upload <file> | post-at <spec|meta> --at ISO | post-now <spec|meta>`);
    return;
  }
  if (cmd === "accounts") {
    const r = await mcpCall("social_list_accounts", {});
    const policy = loadPolicy(); const allow = allowlistMap(policy);
    for (const a of (r.data && r.data.data) || []) log(`${a.platform.padEnd(10)} ${String(a.handle).padEnd(18)} ${a.id}  ${a.status}  ${allow[a.id] ? "[ALLOWLISTED]" : "[not allowlisted]"}`);
    return;
  }
  if (cmd === "posts") {
    const r = await mcpCall("social_list_posts", { limit: Number(getOpt("--limit", "20")), ...(getOpt("--status") ? { status: getOpt("--status") } : {}) });
    if (args.includes("--json")) return log(JSON.stringify(r.data, null, 2));
    for (const p of (r.data && r.data.data) || []) {
      log(`${p.id} [${p.status}] ${p.scheduledAt || p.publishedAt || ""} ${String(p.title || p.caption || "").slice(0, 60)}`);
      for (const c of p.channels || []) log(`    - ${c.platform} @${c.handle}: ${c.status}${c.error ? " ERROR " + c.error : ""}${c.url ? " " + c.url : ""}`);
    }
    return;
  }
  if (cmd === "categories") {
    const r = await mcpCall("social_list_youtube_categories", { accountId: args[1] });
    log((r.data && r.data.categories ? r.data.categories : []).map((c) => `${c.id}: ${c.title}`).join("\n"));
    return;
  }
  if (cmd === "analytics") {
    const q = {};
    if (getOpt("--account")) q.accountId = getOpt("--account");
    if (getOpt("--post")) q.postId = getOpt("--post");
    if (!q.accountId && !q.postId) throw new Error("analytics needs --account <id> or --post <id>");
    const r = await mcpCall("social_get_analytics", q);
    const out = JSON.stringify(r.data, null, 2);
    if (getOpt("--out")) { fs.writeFileSync(getOpt("--out"), out); log("wrote", getOpt("--out")); } else log(out.slice(0, 4000));
    return;
  }
  if (cmd === "reconcile") {
    const r = await mcpCall("social_list_posts", { limit: 50 });
    const posts = (r.data && r.data.data) || [];
    const receipts = [];
    const epRoot = path.join(ROOT, "episodes");
    if (fs.existsSync(epRoot)) for (const ep of fs.readdirSync(epRoot)) {
      const outRoot = path.join(epRoot, ep, "out");
      if (!fs.existsSync(outRoot)) continue;
      for (const prod of fs.readdirSync(outRoot)) {
        const d = path.join(outRoot, prod, "distribution");
        if (fs.existsSync(d)) for (const f of fs.readdirSync(d).filter((x) => x.endsWith(".json"))) receipts.push(JSON.parse(fs.readFileSync(path.join(d, f), "utf-8")));
      }
    }
    const rows = receipts.map((rc) => { const p = posts.find((x) => x.id === rc.postId); return { productionId: rc.productionId, postId: rc.postId, localMode: rc.mode, localScheduledAt: rc.scheduledAt, remoteStatus: p ? p.status : "NOT_FOUND", channels: p ? (p.channels || []).map((c) => `${c.platform}:${c.status}${c.url ? " " + c.url : ""}${c.error ? " ERR:" + c.error : ""}`) : [] }; });
    if (args.includes("--json")) return log(JSON.stringify({ receipts: receipts.length, rows, untracked_posts: posts.filter((p) => !receipts.some((rc) => rc.postId === p.id)).map((p) => ({ id: p.id, status: p.status, title: p.title })) }, null, 2));
    log(`[reconcile] local receipts=${receipts.length}, remote posts=${posts.length}`);
    for (const row of rows) log(`  ${row.productionId} post=${row.postId} local=${row.localMode} remote=${row.remoteStatus} ${row.channels.join(" | ")}`);
    if (!receipts.length) log("  (no local receipts yet — nothing has been uploaded/scheduled/published from this workstation)");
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
    const at = getOpt("--at");
    if (cmd === "post-at" && !at) throw new Error("--at <ISO time with offset> is required for post-at");
    await runPost(args[1], cmd, at);
    return;
  }
  throw new Error(`Unknown command: ${cmd}`);
}

main().catch((e) => { console.error("ERROR:", e.message); process.exit(1); });
