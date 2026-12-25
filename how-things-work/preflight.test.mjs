/** node --test how-things-work/preflight.test.mjs   (needs ffmpeg; makes its own small clips and posts nothing) */
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { after, test } from "node:test";
import { LIMITS, checkJob, fixChapters, jobsOf, plan, prepareJob, probe } from "./preflight.mjs";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "preflight-test-"));
fs.mkdirSync(path.join(dir, "out"));
after(() => fs.rmSync(dir, { recursive: true, force: true }));

const ff = (...a) => execFileSync("ffmpeg", ["-y", "-v", "error", ...a]);
const sha = (f) => createHash("sha256").update(fs.readFileSync(f)).digest("hex");
/** A clip with moving picture and a tone. stillFrom: from that second on, frozen and silent. */
function clip(name, sec, { size = "180x320", fps = 10, stillFrom, noisy } = {}) {
  const file = path.join(dir, "out", name), live = stillFrom ?? sec;
  ff("-f", "lavfi", "-i", `testsrc2=s=${size}:r=${fps}:d=${live}`, "-f", "lavfi", "-i", `sine=440:d=${live}`,
    "-vf", `${noisy ? "noise=alls=60:allf=t," : ""}tpad=stop_mode=clone:stop_duration=${sec - live}`, "-af", `apad=whole_dur=${sec}`, "-t", String(sec),
    "-c:v", "libx264", "-preset", "ultrafast", "-crf", noisy ? "10" : "30", "-pix_fmt", "yuv420p", "-c:a", "aac", file);
  return `out/${name}`;
}
const job = (platform, video, more = {}) => ({ key: platform, platform, video, ...more });

test("a normal video passes unchanged on every platform", () => {
  const video = clip("normal.mp4", 20), before = sha(path.join(dir, video));
  const post = { video, platforms: Object.fromEntries(["youtube", "instagram", "facebook", "tiktok", "pinterest", "x", "snapchat"].map((p) => [p, { caption: "Hi", title: "T", story: ["instagram", "facebook"].includes(p) }])) };
  const jobs = jobsOf(post);
  assert.equal(jobs.length, 9);
  for (const j of jobs) {
    const r = prepareJob(dir, j);
    assert.deepEqual([r.status, r.file, r.notes], ["ok", path.join(dir, video), []], j.key);
  }
  assert.equal(sha(path.join(dir, video)), before);
  assert.ok(!fs.existsSync(path.join(dir, "out", "ready")));
});

test("an oversized file gets a lighter copy of the same length, and the original stays", () => {
  const video = clip("big.mp4", 8, { size: "720x1280", fps: 30, noisy: true }), file = path.join(dir, video), before = sha(file);
  // Same rule as Pinterest's 100 MB, with a small number so the test needs no 100 MB file.
  const limits = { ...LIMITS, pinterest: { ...LIMITS.pinterest, maxBytes: 3e6 } };
  assert.ok(fs.statSync(file).size > 3e6);
  const r = prepareJob(dir, job("pinterest", video), limits), made = probe(r.file);
  assert.equal(r.status, "fix");
  assert.match(r.reason, /too big: pinterest takes 3\.0 MB/);
  assert.ok(made.bytes <= 3e6 && made.audio && Math.abs(made.sec - 8) < 0.2, JSON.stringify(made));
  assert.equal(sha(file), before);
  const { mtimeMs } = fs.statSync(r.file);
  assert.equal(prepareJob(dir, job("pinterest", video), limits).file, r.file);
  assert.equal(fs.statSync(r.file).mtimeMs, mtimeMs, "the copy is reused, not made again");
});

test("the 258 MB train video would have been caught", () => {
  const train = { bytes: 257928816, sec: 166, width: 1080, height: 1920, fps: 30, audio: true };
  assert.ok(train.bytes > LIMITS.pinterest.maxBytes);
  const p = plan(train, train.sec, LIMITS.pinterest.maxBytes);
  assert.deepEqual([p.width, p.height], [1080, 1920]);
  assert.ok(((p.bps + 128e3) * train.sec) / 8 < LIMITS.pinterest.maxBytes);
});

test("a file that can't be made small enough without looking bad is blocked", () => {
  assert.equal(plan({ width: 1080, height: 1920, fps: 30, audio: true }, 600, 10e6), null);
});

test("an X video over 2:20 with content to the end is blocked with a reason", () => {
  const r = prepareJob(dir, job("x", clip("long.mp4", 150)));
  assert.equal(r.status, "blocked");
  assert.match(r.reason, /2:30 is too long: x stops at 2:20.*lose content.*"cutAt"/);
});

test("an X video over 2:20 is shortened at the cut post.json names", () => {
  const r = prepareJob(dir, job("x", "out/long.mp4", { cutAt: 92.5 }));
  assert.equal(r.status, "fix");
  assert.ok(Math.abs(probe(r.file).sec - 92.5) < 0.2);
  assert.equal(checkJob(dir, job("x", "out/long.mp4", { cutAt: 145 })).status, "blocked");
});

test("an X video whose overrun is silent and still loses only that ending", () => {
  const r = prepareJob(dir, job("x", clip("tail.mp4", 145, { stillFrom: 138 })));
  assert.equal(r.status, "fix", r.reason);
  const { sec } = probe(r.file);
  assert.ok(sec > 138 && sec <= 140, String(sec));
  // Content that ends just after the limit must not be cut.
  assert.equal(checkJob(dir, job("x", clip("tail2.mp4", 145, { stillFrom: 142 }))).status, "blocked");
});

test("stories and Facebook reels use their own length limits", () => {
  const video = clip("s100.mp4", 100);
  assert.match(checkJob(dir, { ...job("instagram", video), key: "instagram-story", story: true }).reason, /stops at 1:00.*"storyVideo"/);
  assert.equal(checkJob(dir, job("instagram", video)).status, "ok");
  assert.match(checkJob(dir, job("facebook", video, { options: { publishAs: "reel" } })).reason, /stops at 1:30.*"publishAs": "video"/);
  assert.equal(checkJob(dir, job("facebook", video, { options: { publishAs: "video" } })).status, "ok");
});

test("a missing video is blocked, not a crash", () => {
  assert.match(checkJob(dir, job("x", "out/nope.mp4")).reason, /video not found/);
});

test("short chapters are joined to the one before, and never stop the post", () => {
  const caption = "Intro\n\n0:00 A\n0:12 B\n0:17 C\n0:40 D\n0:55 E\n\n#tag";
  const r = fixChapters(caption, 60);
  assert.equal(r.caption, "Intro\n\n0:00 A\n0:12 B\n0:40 D\n\n#tag");
  assert.equal(r.notes.length, 2);
  const video = checkJob(dir, job("youtube", "out/normal.mp4", { caption: "0:00 A\n0:05 B\n0:12 C" }));
  assert.equal(video.status, "ok");
  assert.match(video.notes[0], /won't show the chapters/);
});

test("chapters that already work, or can't be repaired, are left alone", () => {
  const good = "0:00 A\n0:10 B\n1:00:00 C";
  assert.deepEqual(fixChapters(good, 3700), { caption: good, notes: [] });
  assert.deepEqual(fixChapters("No chapters. Starts at 8:15 daily.", 60).notes, []);
  for (const [bad, why] of [["0:05 A\n0:20 B\n0:40 C", /0:00/], ["0:00 A\n0:40 B\n0:20 C", /go up/], ["0:00 A\n0:20 B\n1:20 C", /after the video ends/]]) {
    const r = fixChapters(bad, 60);
    assert.equal(r.caption, bad);
    assert.match(r.notes[0], why);
  }
});

test("the command reports, makes copies only with --fix, and exits 1 when something is blocked", () => {
  fs.rmSync(path.join(dir, "out", "ready"), { recursive: true, force: true });
  fs.writeFileSync(path.join(dir, "post.json"), JSON.stringify({ video: "out/long.mp4", platforms: { youtube: { caption: "" }, x: { cutAt: 90 }, instagram: { story: true } } }));
  const cli = (...a) => spawnSync(process.execPath, [path.join(import.meta.dirname, "preflight.mjs"), dir, ...a], { encoding: "utf-8" });
  const report = cli();
  assert.equal(report.status, 1);
  assert.match(report.stdout, /OK +youtube[^]*FIX +x [^]*BLOCKED +instagram-story/);
  assert.ok(!fs.existsSync(path.join(dir, "out", "ready")));
  const fixed = cli("--only", "x", "--fix");
  assert.equal(fixed.status, 0, fixed.stderr);
  assert.match(fixed.stdout, /out\/ready\/x-\w+\.mp4/);
});
