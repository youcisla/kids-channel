#!/usr/bin/env node
/**
 * Checks each platform's video before posting, so a file a platform would refuse never gets sent.
 *
 *   node how-things-work/preflight.mjs <video-dir> [--only x,pinterest] [--fix] [--json]
 *
 * Without --fix it only reports. With --fix it also makes the lighter or shorter copies, in <video-dir>/out/ready/.
 * It never posts anything and never changes the original video. Exit code 1 means at least one platform is blocked.
 *
 * What it does for each platform:
 *   ok       the video goes out as it is
 *   fix      a copy is made: lighter when the file is too big, shorter only when no content is lost
 *   blocked  no safe copy is possible; the reason says what to change
 *
 * A video that is too long is shortened in two cases only: the part over the limit is silent and still, or
 * post.json names the end of a complete cut with "cutAt" (seconds) inside that platform ("storyCutAt" for its story).
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const MB = 1e6;
/**
 * Read on the linked pages on 25 Dec 2026. Lengths in seconds. "observed" is what our own uploads showed, because the
 * platform publishes no number. A missing value means no published limit was found, so it isn't checked.
 */
export const LIMITS = {
  youtube: { maxSec: 12 * 3600, maxBytes: 256e9, source: "https://support.google.com/youtube/answer/71673" },
  instagram: { minSec: 3, maxSec: 900, maxBytes: 300 * MB, source: "https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-user/media" },
  "instagram-story": { minSec: 3, maxSec: 60, maxBytes: 100 * MB, source: "https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-user/media" },
  "facebook-reel": { minSec: 3, maxSec: 90, source: "https://developers.facebook.com/docs/video-api/guides/reels-publishing" },
  "facebook-video": { source: "https://developers.facebook.com/docs/video-api/guides/publishing (gives no limit)" },
  "facebook-story": { minSec: 3, maxSec: 60, source: "https://developers.facebook.com/documentation/video-api/page-stories-api" },
  tiktok: { maxSec: 600, everyoneSec: 180, maxBytes: 4e9, source: "https://developers.tiktok.com/docs/en/content-posting-api-media-transfer-guide" },
  pinterest: { minSec: 4, maxSec: 300, maxBytes: 100 * MB, source: "https://help.pinterest.com/en/article/review-pin-specs (length); size observed: 258 MB refused with error 413, 83 MB accepted" },
  x: { maxSec: 140, maxBytes: 10 * MB, source: "https://help.x.com/en/using-x/x-videos (140 s, 512 MB); 10 MB is the browser upload's limit in PLAYBOOK.md" },
  snapchat: { minSec: 5, source: "https://help.snapchat.com/hc/en-us/articles/7012288096532 (shortest length; no longest length or size found)" },
};

/** Which row of LIMITS applies to a job. */
export function placement({ platform, story, options }) {
  if (story) return `${platform}-story`;
  if (platform === "facebook") return options?.publishAs === "video" ? "facebook-video" : "facebook-reel";
  return platform;
}

/** Every post in a post.json: one per platform, plus its story. publish.mjs posts exactly these. */
export function jobsOf(post) {
  return Object.entries(post.platforms).flatMap(([platform, p]) => {
    const { caption, title, options, boardId, thumbnail, cutAt } = p;
    const main = { key: platform, platform, caption, title, options, boardId, thumbnail, cutAt, video: p.video || post.video };
    const story = { key: `${platform}-story`, platform, story: true, caption: "", options: { ...options, publishAs: "story" }, cutAt: p.storyCutAt, video: p.storyVideo || main.video };
    return p.story ? [main, story] : [main];
  });
}

function run(cmd, args) {
  const r = spawnSync(cmd, args, { encoding: "utf-8", maxBuffer: 64e6 });
  if (r.error) throw new Error(`${cmd} could not start: ${r.error.message}`);
  if (r.status !== 0) throw new Error(`${cmd} failed: ${r.stderr.trim().split("\n").slice(-3).join(" ").slice(0, 400)}`);
  return r;
}

export function probe(file) {
  if (!fs.existsSync(file)) throw new Error(`video not found: ${file}`);
  const j = JSON.parse(run("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,width,height,avg_frame_rate:format=duration", "-of", "json", file]).stdout);
  const v = j.streams?.find((s) => s.codec_type === "video"), sec = Number(j.format?.duration);
  if (!v || !(sec > 0)) throw new Error(`not a readable video: ${file}`);
  const [n, d] = v.avg_frame_rate.split("/").map(Number);
  return { bytes: fs.statSync(file).size, sec, width: v.width, height: v.height, fps: n / d || 30, audio: j.streams.some((s) => s.codec_type === "audio") };
}

/** True when everything after `from` is both silent and motionless, so cutting it loses nothing. */
function nothingAfter(file, from, info) {
  const log = run("ffmpeg", ["-hide_banner", "-nostats", "-ss", String(from), "-i", file, "-vf", "freezedetect=n=-60dB:d=0.1",
    ...(info.audio ? ["-af", "silencedetect=n=-50dB:d=0.1"] : []), "-f", "null", "-"]).stderr;
  const whole = (kind) => {
    const starts = [...log.matchAll(new RegExp(`${kind}_start: (-?[\\d.]+)`, "g"))].map((m) => Number(m[1]));
    const end = Number(log.match(new RegExp(`${kind}_end: ([\\d.]+)`))?.[1] ?? Infinity);
    return starts.length === 1 && starts[0] < 0.1 && end >= info.sec - from - 0.1;
  };
  return whole("freeze") && (!info.audio || whole("silence"));
}

const AUDIO_BPS = 128e3;
/** Picture size and bitrate for a copy under maxBytes, or null when it would look bad. */
export function plan(info, sec, maxBytes) {
  const target = maxBytes ? (maxBytes * 0.94 * 8) / sec - (info.audio ? AUDIO_BPS : 0) : Infinity;
  const short = Math.min(info.width, info.height);
  // Bits per pixel per frame. Our 720p X copies looked fine at 0.017; full size keeps a wider margin.
  for (const [size, floor] of [[short, short > 720 ? 0.04 : 0.015], ...(short > 720 ? [[720, 0.015]] : [])]) {
    const k = size / short, width = 2 * Math.round((info.width * k) / 2), height = 2 * Math.round((info.height * k) / 2);
    if (target >= floor * width * height * info.fps) return { width, height, bps: Math.floor(Math.min(target, 12e6)) };
  }
  return null;
}

const mb = (b) => `${(b / MB).toFixed(b < 10 * MB ? 1 : 0)} MB`;
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/**
 * YouTube shows chapters only when the first is 0:00, there are at least three in order, and each lasts 10 seconds.
 * A chapter that is too short is joined to the one before it by removing its line. Bad chapters never stop a post.
 * https://support.google.com/youtube/answer/9884579
 */
export function fixChapters(caption = "", sec) {
  const lines = caption.split("\n"), found = [];
  lines.forEach((text, i) => {
    const m = text.match(/^\s*(?:(\d+):)?(\d{1,2}):(\d\d)\b/);
    if (m) found.push({ i, text: text.trim(), at: Number(m[1] || 0) * 3600 + Number(m[2]) * 60 + Number(m[3]) });
  });
  const asIs = (why) => ({ caption, notes: why ? [`YouTube won't show the chapters: ${why}`] : [] });
  if (found.length < 2) return asIs();
  if (found[0].at !== 0) return asIs("the first one must start at 0:00");
  if (found.some((c, n) => n && c.at <= found[n - 1].at)) return asIs("the times must go up");
  if (found.at(-1).at >= sec) return asIs(`"${found.at(-1).text}" starts after the video ends (${clock(sec)})`);
  const keep = [];
  for (const c of found) if (!keep.length || c.at - keep.at(-1).at >= 10) keep.push(c);
  if (keep.length > 1 && sec - keep.at(-1).at < 10) keep.pop();
  if (keep.length < 3) return asIs(`only ${keep.length} of the ${found.length} last at least 10 seconds, and it needs 3`);
  const drop = found.filter((c) => !keep.includes(c));
  if (!drop.length) return asIs();
  const gone = new Set(drop.map((c) => c.i));
  return {
    caption: lines.filter((_, i) => !gone.has(i)).join("\n"),
    notes: drop.map((c) => `chapter "${c.text}" removed: a chapter under 10 seconds makes YouTube hide them all`),
  };
}

/**
 * Decides what a job needs, without writing anything.
 * Returns { status: "ok" | "fix" | "blocked", file, reason, notes, caption, encode? }.
 */
export function checkJob(dir, job, limits = LIMITS) {
  const file = path.resolve(dir, job.video), where = placement(job), limit = limits[where];
  const out = { key: job.key, status: "ok", file, reason: "", notes: [], caption: job.caption };
  const blocked = (reason) => ({ ...out, status: "blocked", reason });
  if (!limit) return blocked(`no limits are known for "${where}"; add them to LIMITS in preflight.mjs`);
  let info;
  try { info = probe(file); } catch (e) { return blocked(e.message); }

  if (limit.minSec && info.sec < limit.minSec) return blocked(`${info.sec.toFixed(1)} s is too short: ${where} needs at least ${limit.minSec} s`);
  let sec = info.sec;
  const why = [];
  if (limit.maxSec && info.sec > limit.maxSec) {
    const over = `${clock(info.sec)} is too long: ${where} stops at ${clock(limit.maxSec)}`;
    if (job.cutAt !== undefined) {
      if (!(job.cutAt >= (limit.minSec || 1) && job.cutAt <= limit.maxSec)) return blocked(`${over}, and the cut at ${job.cutAt} s doesn't fit either`);
      sec = job.cutAt;
      why.push(`${over}; cut at ${sec} s as post.json says`);
    } else {
      // A little under the limit, because audio frames can make the finished file slightly longer.
      const end = limit.maxSec - 0.1;
      if (!nothingAfter(file, end, info)) {
        const name = job.story ? "storyCutAt" : "cutAt", own = job.story ? "storyVideo" : "video";
        const hint = where === "facebook-reel" ? ', or set "publishAs": "video"' : "";
        return blocked(`${over}, and cutting there would lose content. Give it its own cut ("${own}"), or the end of a complete part ("${name}")${hint}`);
      }
      sec = end;
      why.push(`${over}; only a silent, still ending is cut`);
    }
  }
  const heavy = limit.maxBytes && info.bytes > limit.maxBytes;
  if (heavy) why.push(`${mb(info.bytes)} is too big: ${where} takes ${mb(limit.maxBytes)}`);
  if (why.length) {
    const encode = plan(info, sec, limit.maxBytes);
    if (!encode) return blocked(`${why.join("; ")}. A copy small enough would look bad at this length, so make a shorter cut`);
    Object.assign(out, { status: "fix", reason: why.join("; "), encode: { ...encode, sec, cut: sec < info.sec, audio: info.audio, maxBytes: limit.maxBytes } });
  }
  if (limit.everyoneSec && sec > limit.everyoneSec) out.notes.push(`over ${clock(limit.everyoneSec)}: only some ${job.platform} accounts can post this length`);
  if (job.platform === "youtube" && !job.story) {
    if (sec > 900) out.notes.push("over 15:00: YouTube takes it only from an account verified by phone");
    if (/#shorts\b/i.test(`${job.title} ${job.caption}`) && (sec > 180 || info.width > info.height)) out.notes.push("tagged #Shorts, but YouTube treats it as a normal video (Shorts are vertical or square, 3:00 at most)");
    const chapters = fixChapters(job.caption, sec);
    out.caption = chapters.caption;
    out.notes.push(...chapters.notes);
  }
  return out;
}

/** checkJob, and then the copy if one is needed. The returned `file` is the one to post; `made` says it is a copy. */
export function prepareJob(dir, job, limits = LIMITS) {
  const result = checkJob(dir, job, limits);
  if (result.status !== "fix") return result;
  const { width, height, bps, sec, cut, audio, maxBytes } = result.encode;
  const src = fs.statSync(result.file);
  const id = createHash("sha256").update(JSON.stringify([result.file, src.size, src.mtimeMs, result.encode])).digest("hex").slice(0, 10);
  const ready = path.join(dir, "out", "ready"), copy = path.join(ready, `${job.key}-${id}.mp4`);
  if (fs.existsSync(copy)) return { ...result, made: true, file: copy };
  fs.mkdirSync(ready, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "preflight-")), part = path.join(ready, `${job.key}-${id}.part.mp4`);
  try {
    const video = ["-y", "-v", "error", "-i", result.file, ...(cut ? ["-t", String(sec)] : []), "-map", "0:v:0", "-vf", `scale=${width}:${height}`,
      "-c:v", "libx264", "-preset", "medium", "-pix_fmt", "yuv420p", "-b:v", String(bps), "-maxrate", String(Math.round(bps * 1.5)), "-bufsize", String(bps * 2),
      "-passlogfile", path.join(tmp, "pass")];
    run("ffmpeg", [...video, "-pass", "1", "-an", "-f", "null", "-"]);
    run("ffmpeg", [...video, "-pass", "2", ...(audio ? ["-map", "0:a:0", "-c:a", "aac", "-b:a", String(AUDIO_BPS)] : []), "-movflags", "+faststart", part]);
    const made = probe(part);
    if ((maxBytes && made.bytes > maxBytes) || Math.abs(made.sec - sec) > 0.5 || made.audio !== audio)
      return { ...result, status: "blocked", reason: `${result.reason}. The copy came out wrong (${mb(made.bytes)}, ${made.sec.toFixed(1)} s), so it wasn't used` };
    fs.renameSync(part, copy);
    return { ...result, made: true, file: copy, notes: [`copy is ${mb(made.bytes)}, ${clock(made.sec)}, ${width}x${height}`, ...result.notes] };
  } catch (e) {
    return { ...result, status: "blocked", reason: `${result.reason}. Making the copy failed: ${e.message}` };
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
    fs.rmSync(part, { force: true });
  }
}

/** One readable line per finding, for the plan and the log. */
export function describe(r, dir) {
  const rel = path.relative(dir, r.file).replaceAll("\\", "/");
  const head = r.status === "ok" ? rel : `${r.reason}${r.status === "fix" ? (r.made ? ` -> ${rel}` : " -> a copy will be made") : ""}`;
  return [`${r.status.toUpperCase().padEnd(8)} ${r.key.padEnd(17)} ${head}`, ...r.notes.map((n) => `${" ".repeat(27)}note: ${n}`)].join("\n");
}

function main() {
  const args = process.argv.slice(2), i = args.indexOf("--only"), only = i >= 0 ? args[i + 1]?.split(",") : null;
  if (!args[0] || args[0].startsWith("--")) throw new Error("usage: preflight.mjs <video-dir> [--only x,pinterest] [--fix] [--json]");
  const dir = path.resolve(args[0]), post = JSON.parse(fs.readFileSync(path.join(dir, "post.json"), "utf-8"));
  const step = args.includes("--fix") ? prepareJob : checkJob;
  const results = jobsOf(post).filter((j) => !only || only.includes(j.platform)).map((j) => step(dir, j));
  console.log(args.includes("--json") ? JSON.stringify(results, null, 1) : results.map((r) => describe(r, dir)).join("\n"));
  if (results.some((r) => r.status === "blocked")) process.exitCode = 1;
}
if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  try { main(); } catch (e) { console.error(e.message); process.exitCode = 1; }
}
