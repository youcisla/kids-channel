#!/usr/bin/env node
// Reschedule already-scheduled Almost Got Me posts in place (no media re-upload): get -> cancel -> update draft -> schedule at new time -> readback -> ledger.
// Usage: node pipeline/reschedule_episode.mjs episodes/s1e01/publication.json [--yes] [--only=platform,...]
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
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
const unwrap = (res) => { const d = res.data && res.data.data ? res.data.data : res.data; return d && d.post ? d.post : d; };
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
const sameMinute = (a, b) => { const x = new Date(a).getTime(), y = new Date(b).getTime(); return Number.isFinite(x) && Math.abs(x - y) < 60_000; };

if (!PUB_REL) { console.error("usage: node pipeline/reschedule_episode.mjs <publication.json> [--yes] [--only=platform,...]"); process.exit(1); }
const pub = JSON.parse(fs.readFileSync(path.join(ROOT, PUB_REL), "utf-8"));
const ledger = readLedger();
const qaErrors = [];
const plan = [];
for (const pl of PLATFORMS) {
  if (only && !only.has(pl)) continue;
  const p = pub.platforms[pl];
  if (!p) { qaErrors.push(`${pl}: missing platform config`); continue; }
  const when = new Date(p.scheduledAt);
  if (!Number.isFinite(when.getTime())) qaErrors.push(`${pl}: bad scheduledAt`);
  else if (when.getTime() <= Date.now() + 5 * 60_000) qaErrors.push(`${pl}: scheduledAt ${p.scheduledAt} is not at least 5 minutes in the future`);
  const row = ledger.find((r) => r.episode_id === pub.episodeId && r.platform === pl && ["scheduled", "published"].includes(r.status));
  if (!row || !row.post_id) qaErrors.push(`${pl}: no scheduled post in ledger`);
  else plan.push({ platform: pl, postId: row.post_id, from: row.scheduled_at, to: p.scheduledAt, mediaAssetId: row.media_asset_id });
}
if (qaErrors.length) { console.error("PREFLIGHT FAILED:\n - " + qaErrors.join("\n - ")); process.exit(1); }
console.log(JSON.stringify({ preflight: "ok", episode: pub.episodeId, mode: "reschedule-in-place", scheduleDateLocal: pub.scheduleDateLocal, timezone: pub.timezone, plan }));
if (!YES) { console.log("Dry run only. Pass --yes to cancel and reschedule existing posts."); process.exit(0); }

fs.mkdirSync(RECEIPTS, { recursive: true });
const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
const results = [];
const rows = readLedger();
for (const t of plan) {
  const pl = t.platform, p = pub.platforms[pl];
  const base = `${p.idempotencyKey}-resched-${stamp}`;
  const rec = { at: new Date().toISOString(), platform: pl, postId: t.postId, from: t.from, to: t.to };
  try {
    const before = unwrap(await mcpCall("social_get_post", { postId: t.postId }));
    rec.before = { status: before?.status, scheduledAt: before?.scheduledAt || before?.proposedPublishAt, mediaAssetIds: before?.mediaAssetIds };
    if (!before || !["scheduled", "draft"].includes(before.status)) throw new Error(`post ${t.postId} is ${before?.status}, expected scheduled or draft`);
    if (before.status === "scheduled") {
      rec.cancel = (await mcpCall("social_cancel_post", { postId: t.postId, idempotencyKey: `${base}-cancel-${pl}` })).data;
      console.log(`${pl}: cancelled to draft`);
    } else console.log(`${pl}: already draft, resuming`);
    const asset = (Array.isArray(before.mediaAssetIds) && before.mediaAssetIds[0]) || t.mediaAssetId;
    const opts = JSON.parse(JSON.stringify(p.options || {}));
    const row = rows.find((r) => r.episode_id === pub.episodeId && r.platform === pl && r.post_id === t.postId);
    if (pl === "youtube" && opts.youtube) {
      const m = /thumbnail=([0-9a-f-]{36})/.exec(row?.notes || "");
      if (m) opts.youtube.thumbnail = { assetId: m[1] };
      else if (!opts.youtube.thumbnail || !opts.youtube.thumbnail.assetId) delete opts.youtube.thumbnail;
    }
    const perAccount = { [p.accountId]: { caption: p.caption, ...(pl === "youtube" ? { title: p.title } : {}), options: opts } };
    rec.update = (await mcpCall("social_update_draft", { postId: t.postId, mediaAssetIds: [asset], caption: p.caption, ...(pl === "youtube" ? { title: p.title } : {}), perAccount, idempotencyKey: `${base}-update-${pl}` })).data;
    console.log(`${pl}: draft kept with media ${asset}`);
    rec.schedule = (await mcpCall("social_schedule_post", { postId: t.postId, at: p.scheduledAt, mode: "at", idempotencyKey: `${base}-schedule-${pl}` })).data;
    const rb = unwrap(await mcpCall("social_get_post", { postId: t.postId }));
    rec.readback = rb;
    fs.writeFileSync(path.join(RECEIPTS, `${pub.episodeId}-${pl}-reschedule.json`), JSON.stringify(rec, null, 2));
    const status = rb?.status || "unknown";
    const scheduledAt = rb?.scheduledAt || rb?.proposedPublishAt || p.scheduledAt;
    const okStatus = status === "scheduled" && sameMinute(scheduledAt, p.scheduledAt);
    if (row) {
      row.status = status; row.scheduled_at = scheduledAt; row.date = pub.scheduleDateLocal || row.date;
      if (!/rescheduled /.test(row.notes || "")) row.notes = `${row.notes ? row.notes + "; " : ""}rescheduled to ${pub.scheduleDateLocal} (was ${String(t.from).slice(0, 10)}); original idempotency key kept`;
      writeLedger(rows);
    } else throw new Error("ledger row not found during update");
    results.push({ platform: pl, postId: t.postId, status, scheduledAt, ok: okStatus });
    console.log(`${pl}: ${status} post=${t.postId} scheduledAt=${scheduledAt}`);
    if (!okStatus) throw new Error(`${pl}: readback status=${status} scheduledAt=${scheduledAt}, expected scheduled at ${p.scheduledAt}`);
  } catch (e) {
    rec.error = String(e.message || e);
    fs.writeFileSync(path.join(RECEIPTS, `${pub.episodeId}-${pl}-reschedule.json`), JSON.stringify(rec, null, 2));
    results.push({ platform: pl, postId: t.postId, ok: false, error: rec.error });
    console.error(`${pl}: FAILED — ${rec.error}`);
  }
}
const failures = results.filter((r) => r.ok === false);
console.log(JSON.stringify({ done: true, mode: "reschedule-in-place", results, failures: failures.length }));
if (failures.length) process.exit(1);
