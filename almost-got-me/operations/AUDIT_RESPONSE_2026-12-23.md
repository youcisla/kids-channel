# Almost Got Me — Audit Response & Progress Handoff (2026-12-23)


> **UPDATE 2026-12-23 ~14:30 UTC — schedules cancelled by owner stop order.** All 27 scheduled Almost Got Me posts were cancelled back to draft; S1E01 Facebook had already published (14:05 UTC). The §1/§2 schedule tables below describe the state *before* that stop order — see `CANCELLATION_2026-12-23.md` for current status. From now on nothing is scheduled until the owner writes `APPROVED <episode>`.

Snapshot written ~14:35 UTC (Brightbean readback at 2026-12-23T14:21:14.330Z). Everything needed to review is in git:
the auditor's report (`AUDIT_2026-12-23.md`, copied verbatim into this folder), the pre-audit handoff
(`AUDIT_HANDOFF_2026-12-23.md`), the live post snapshot (`scheduled_posts_snapshot_2026-12-23.json`),
`ledger.csv`, `media.json`, and `receipts/`.

## 1. Status in one screen — what is fixed, what is still old in Brightbean

| Episode | Due (Paris) | Media in Brightbean now | v3 (audit-fixed) status |
|---|---|---|---|
| S1E01 | 23 Dec 15/18/19/22 | `86871199…` = v3 | **DONE, all 4 replaced.** FB published 14:00 UTC (15:00 Paris); IG/TT/YT still upcoming. Covers refreshed; YT thumb `68675c00…`. |
| S1E02 | 24 Dec 15/18/19/22 | `d3334ed6…` = v3 | **DONE, all 4 replaced** (≈14:13 UTC). YT thumb `a03347f2…`. |
| S1E03 | 25 Dec 15/18/19/22 | `3214604d…` = **OLD v2** | **PARTIAL.** v3 raw render exists locally (`episodes/s1e03/out/video_v3_hf.mp4`, 14:15:52 UTC, exit 0) but was **not muxed and not replaced** (the replace call was interrupted). |
| S1E04 | 26 Dec 15/18/19/22 | `d403bfbf…` = **OLD v2** | **NOT DONE.** v3 render was killed at ~60 % (14:15:52–≈14:18 UTC). |
| L1 | 27 Dec 16:00 (long 16:9) | `f6423d7a…` = **OLD v2** | **NOT DONE.** v3 render never started (render loop was stopped after E04 was killed). |
| S1E05 | 28 Dec 15/18/19/22 | `3d93e597…` = v3 | **DONE, all 4 replaced** (≈14:09 UTC). New number `08081 570199`; covers refreshed; YT thumb `d5790221…`. |
| S1E06 | 29 Dec 15/18/19/22 | `8ab4379b…` = v3 | **DONE, all 4 replaced** (≈14:11 UTC). `company.example`; YT thumb `3873f818…`. |

- Total posts in Brightbean: **28** (4 per episode). At the 2026-12-23T14:21:14.330Z readback: 27 open + 1 published
  (S1E01 Facebook, post `03fee463…`, published 14:00 UTC). Open posts: FB 6, IG 7, TT 7, YT 7. No duplicates
  (the snapshot JSON lists every post with its post ID, media asset ID, time, status and YT thumbnail).
- `ledger.csv` still shows S1E01 Facebook as `scheduled`; Brightbean already published it. Ledger was not
  rewritten with `publishedAt`.
- **Latest video files created locally** (all under `kids-channel/almost-got-me/`, git-ignored `out/`):
  - Latest raw render: `episodes/s1e03/out/video_v3_hf.mp4` (14:15:52 UTC, 54 MB, 1080×1920, not muxed).
  - Latest finished, muxed, audio-included: `episodes/s1e02/out/video_v3.mp4` = `episodes/s1e02/out/video_v2.mp4` (≈14:13 UTC, 68.6 MB, 64.56 s).
  - Others muxed: `episodes/s1e01/out/video_v3.mp4` (= `video_v2.mp4`), `episodes/s1e05/out/video_v3.mp4` (= `video_v2.mp4`), `episodes/s1e06/out/video_v3.mp4` (= `video_v2.mp4`).

## 2. Scheduled posts (Brightbean readback, 2026-12-23T14:21:14.330Z)

| Episode | Platform | Post ID | Scheduled (UTC) | Media asset ID | Status | YT thumb |
|---|---|---|---|---|---|---|
| s1e01 | instagram | `cb967d83-bd49-4379-9b74-8273013b2602` | 2026-12-23T17:00:00.000Z | `86871199-c4af-43c1-99a3-90d814470fa6` | scheduled |  |
| s1e01 | tiktok | `6a930d2f-3f5a-436f-bbb5-43cf9292a04f` | 2026-12-23T18:00:00.000Z | `86871199-c4af-43c1-99a3-90d814470fa6` | scheduled |  |
| s1e01 | youtube | `56b6dd26-b7d5-4dea-9637-72376713bc2f` | 2026-12-23T21:00:00.000Z | `86871199-c4af-43c1-99a3-90d814470fa6` | scheduled |  |
| s1e02 | facebook | `1ec2e7fa-542f-49a3-8e70-4e7ba72851e2` | 2026-12-24T14:00:00.000Z | `d3334ed6-ec8c-4b87-9377-a2457d8d76dc` | scheduled |  |
| s1e02 | instagram | `b3967357-b829-4130-8502-41756d9d17ab` | 2026-12-24T17:00:00.000Z | `d3334ed6-ec8c-4b87-9377-a2457d8d76dc` | scheduled |  |
| s1e02 | tiktok | `4b8243b0-b902-4d45-b606-cb629fae7e2e` | 2026-12-24T18:00:00.000Z | `d3334ed6-ec8c-4b87-9377-a2457d8d76dc` | scheduled |  |
| s1e02 | youtube | `5d08830a-30dc-4b77-9fe7-648fa4194b88` | 2026-12-24T21:00:00.000Z | `d3334ed6-ec8c-4b87-9377-a2457d8d76dc` | scheduled |  |
| s1e03 | facebook | `80d2faa4-6529-418f-99d5-de522add142c` | 2026-12-25T14:00:00.000Z | `3214604d-c96e-4dcb-9b2d-6a9e2ad0a2a6` | scheduled |  |
| s1e03 | instagram | `2a10ab81-4269-439e-8521-5e034e19e9b8` | 2026-12-25T17:00:00.000Z | `3214604d-c96e-4dcb-9b2d-6a9e2ad0a2a6` | scheduled |  |
| s1e03 | tiktok | `d9a99d41-397e-4843-99b1-6c68f376528b` | 2026-12-25T18:00:00.000Z | `3214604d-c96e-4dcb-9b2d-6a9e2ad0a2a6` | scheduled |  |
| s1e03 | youtube | `9505f219-0b08-4700-87db-30fc8f06ca46` | 2026-12-25T21:00:00.000Z | `3214604d-c96e-4dcb-9b2d-6a9e2ad0a2a6` | scheduled |  |
| s1e04 | facebook | `3361f66c-6add-41f5-aa41-d1aff9f28903` | 2026-12-26T14:00:00.000Z | `d403bfbf-848b-45e7-9352-7c99324c965f` | scheduled |  |
| s1e04 | instagram | `6da3d010-073b-47ec-bac1-6989a871945f` | 2026-12-26T17:00:00.000Z | `d403bfbf-848b-45e7-9352-7c99324c965f` | scheduled |  |
| s1e04 | tiktok | `e462b135-0aa7-44b1-9892-6e5a34dc59bf` | 2026-12-26T18:00:00.000Z | `d403bfbf-848b-45e7-9352-7c99324c965f` | scheduled |  |
| s1e04 | youtube | `16cd48a7-03f1-48fb-bd80-1af8bf57ea2f` | 2026-12-26T21:00:00.000Z | `d403bfbf-848b-45e7-9352-7c99324c965f` | scheduled |  |
| l1 | facebook | `c2272b15-3b61-415f-88cf-6d0d136bd065` | 2026-12-27T15:00:00.000Z | `f6423d7a-49f0-489f-ac9b-f4e22bbaea6a` | scheduled |  |
| l1 | instagram | `a1d0b1c1-3e2d-469f-af64-ad3f923a5d7a` | 2026-12-27T15:00:00.000Z | `f6423d7a-49f0-489f-ac9b-f4e22bbaea6a` | scheduled |  |
| l1 | tiktok | `8d1825be-78f6-4cbf-a26e-83cd76d6ef3e` | 2026-12-27T15:00:00.000Z | `f6423d7a-49f0-489f-ac9b-f4e22bbaea6a` | scheduled |  |
| l1 | youtube | `d9e783f3-ae0d-4ac2-8def-87fd5eec98ce` | 2026-12-27T15:00:00.000Z | `f6423d7a-49f0-489f-ac9b-f4e22bbaea6a` | scheduled |  |
| s1e05 | facebook | `9e7c03ff-eff2-4467-ae26-9b937c6c3db4` | 2026-12-28T14:00:00.000Z | `3d93e597-0f71-41a2-9eab-20f1c54f5739` | scheduled |  |
| s1e05 | instagram | `5fe20a29-34e3-4083-ab7d-27c4da994c4e` | 2026-12-28T17:00:00.000Z | `3d93e597-0f71-41a2-9eab-20f1c54f5739` | scheduled |  |
| s1e05 | tiktok | `082b6041-9b00-46dc-93db-04de4147974f` | 2026-12-28T18:00:00.000Z | `3d93e597-0f71-41a2-9eab-20f1c54f5739` | scheduled |  |
| s1e05 | youtube | `66874231-1fac-4a18-9a42-2eead472c3a3` | 2026-12-28T21:00:00.000Z | `3d93e597-0f71-41a2-9eab-20f1c54f5739` | scheduled |  |
| s1e06 | facebook | `49545af7-3c49-4763-b0d7-5b586a6a9afc` | 2026-12-29T14:00:00.000Z | `8ab4379b-84f2-4bcd-a7bc-480ee00f8ade` | scheduled |  |
| s1e06 | instagram | `0806cddf-b384-4bd1-a59b-19a6d7647c53` | 2026-12-29T17:00:00.000Z | `8ab4379b-84f2-4bcd-a7bc-480ee00f8ade` | scheduled |  |
| s1e06 | tiktok | `8d1530f2-cf55-43bb-87ed-7dc3f84af0bc` | 2026-12-29T18:00:00.000Z | `8ab4379b-84f2-4bcd-a7bc-480ee00f8ade` | scheduled |  |
| s1e06 | youtube | `3e4b259b-94c5-4167-b6f0-7d5a45e68097` | 2026-12-29T21:00:00.000Z | `8ab4379b-84f2-4bcd-a7bc-480ee00f8ade` | scheduled |  |

(S1E01 Facebook `03fee463-a763-4b42-8bf8-9f08138ee625` is the published post and is no longer in the open list.)

## 3. Audit findings — what changed in this response

### Fixed

- **B1 — rig leg state leak (state depended on prior frames).** `lib3d/cast3d.js`: both `pose()` functions now
  always redraw legs and set shoes; when `walk == null` they use the rest pose (`sw = 0`, `lift = 0`). The file's
  header claim ("pure function of its inputs") is now true.
  - Evidence: tracked new test `pipeline/check_seek_order.py` → `s1e01 t=8.0/20.0`, `s1e05 t=8.0/20.0`,
    `s1e06 t=8.0/20.0`, `s1e02 t=8.0` all report `0px fresh-vs-after-0.9s, 0px fresh-vs-after-0s` (PASS).
  - Re-render status: E01, E02, E05, E06 rendered + muxed + replaced (see §1). E03 rendered, not muxed/replaced.
    E04 and L1 must still be re-rendered.
- **B4 — E05 phone number not reserved.** `episodes/s1e05/hf/stage.js`: `0800 555 0199` → `08081 570199`
  (Ofcom drama range 08081 570000–570999), 3 occurrences (alert box, countdown card, big pop-up).
  Verified on frames of `episodes/s1e05/out/video_v3.mp4` at 3.2 s, 17.6 s, 59.0 s. E05 covers regenerated
  (the old YouTube cover still showed the old number). All 4 E05 posts replaced with media `3d93e597…`.
- **B5 — E01 unregistered domain.** `episodes/s1e01/hf/stage.js`: `track-parcel-fast.site` → `track-parcel.example`
  (reserved `.example` TLD, RFC 2606), 3 occurrences. Verified on frame of `episodes/s1e01/out/video_v3.mp4`
  at 24.0 s. E01 `covers/still_wide.jpg` + 4 covers regenerated (old YT cover showed the old domain).
  All 4 E01 posts replaced with media `86871199…`; YouTube post replaced again at ≈14:10 UTC so its thumbnail
  is the new `68675c00…`.
- **B2 — rebuild dependencies (mostly fixed).**
  - `almost-got-me/assets/Fredoka.ttf` is now tracked (`.gitignore` got a `!almost-got-me/assets/Fredoka.ttf`
    negation after `**/*.ttf`).
  - `almost-got-me/lib3d/package.json` + `package-lock.json` pin `three` **0.188.0**.
  - `almost-got-me/package.json` + `package-lock.json` pin `hyperframes` **0.7.65** (the version the renders used).
  - Still open: `pipeline/render.mjs` / `pipeline/server.mjs` still reference the ignored `engine/` folder —
    they are the legacy non-HyperFrames renderer and are not used by the `episodes/*/hf` path. Decide archive/remove.
- **B3 — timing/caption step saved.** New tracked `pipeline/enrich_alignment.py`:
  `python pipeline/enrich_alignment.py episodes/<ep>` reads `out/timing.json` + `audio/eleven_v2/lines.json`
  + `<line-id>.json` alignment and writes `out/timing.json`, `episodes/<ep>/timing.json`, `out/captions.srt`,
  and updates `out/audio_report.json` timing fields. Verified: reproduces the committed
  `episodes/s1e06/timing.json` byte-identically and leaves `audio_report.json` unchanged.
  - Mixer: `pipeline/studio_audio.py` at HEAD is the mixer that built every master. The working tree has one
    uncommitted, unrelated 1-line diff (default `gale` voice for Wondersprouts) which was deliberately NOT
    committed; Almost Got Me uses `narrator`/`milo` voices and is unaffected. `tts_eleven.py` and
    `prepare_eleven_cache.py` are tracked.
- **New tooling bug found and fixed: `replace_episode.mjs` idempotency replay.** The script built its
  cancel/update/schedule keys from a static base (`<idempotencyKey>-v2`). On re-use (E01 had already been
  replaced once during the v2 remake), Brightbean replayed the old cached `social_cancel_post` response
  (`status: scheduled`), so the cancel was a silent no-op and `social_update_draft` failed with
  "Only drafts can be edited (this post is scheduled)". **No post was lost or wrongly published** — all four
  E01 posts stayed `scheduled` with their old media until the fix. Fix: `RUN_STAMP` (UTC timestamp) is
  appended to the key base so every run uses fresh keys. Evidence: the failed attempt at 13:52:03–13:52:25 UTC (its
  per-platform receipt files were overwritten by the successful re-run, so it is recorded here only), then
  four successful replaces at 13:54:19–13:54:46 UTC whose receipts are in `receipts/`.
- **E06 minor string:** `company.com ✓` → `company.example ✓` (reserved TLD) in `episodes/s1e06/hf/stage.js`.

### Not addressed in this pass (still open, for the next agent)

M1 audio-driven lip sync; M2 mouth shape pop; M3 caption safe-area (~400 px) + source line placement;
M4 market mismatch (US FTC sources vs £ prices / UK number / French channel); M5 production labels on
thumbnails ("S1E01 REMAKE · SATIRE PUNCH · 3D CAST"); M6 thumbnail framing; M7 shared stage module;
M8 named pose/expression list; M9 shared palette; M10 shape/golden-frame trait tests (only the seek-order
test was added); M11 voice cache key includes settings; M12 publisher media-hash checks; M13 replace
failure recovery (on failure, reschedule the old version); M14 CI / one-command check.
m1 camera drift on text cards; m2 system fonts in canvas textures; m3 loudness spread −13.7…−14.9 LUFS;
m4 old v1 files (`lib/cast.js`, etc.); m5 audio_report engine label (ignored `out/` file; enrich script
only updates timing fields); m6 ground text clipped on floor; m7 character bible/changelog.

## 4. What happened, in order (UTC, 2026-12-23)

- ≈13:40–13:44 Read audit, checked repo/state. Applied cast3d leg fix, E01 domain, E05 number, E06 string.
  Seek-order inline test: 0 px diff.
- 13:45–13:48:55 E01 v3 render (first attempt 13:41 failed: HyperFrames `FFMPEG_ENCODE_TIMEOUT` 600 s hit
  because my parallel Playwright/npm work starved it; re-ran with `FFMPEG_ENCODE_TIMEOUT_MS=1800000` and idle machine).
- 13:50 Mux E01 v3 → `out/video_v3.mp4`; copied to `out/video_v2.mp4` (publication path).
- 13:52:03–13:52:25 First `replace_episode.mjs` run: cancel replayed (no-op), update failed on all 4; posts
  stayed scheduled with old media. Diagnosed static idempotency keys.
- 13:54:19 Patched keys; replaced E01 Facebook (`03fee463…` → media `86871199…`). 13:54:46 replaced E01
  Instagram/TikTok/YouTube. Verified readback: all 4 scheduled with `86871199…`.
- 13:56–14:00:33 E05 v3 render → mux `out/video_v3.mp4` (66.16 s, 0 silences, 0 freezes) → copied to
  `out/video_v2.mp4`; frames checked (`08081 570199`).
- 14:00 E01 Facebook published (15:00 Paris) with v3 media.
- 14:00:33–14:05:08 E06 v3 render → mux (64.0 s, 0 silences/freezes) → `video_v3.mp4` → `video_v2.mp4`.
- 14:05:08–14:11:28 E02 v3 render → mux (64.56 s, 0 silences/freezes) → `video_v3.mp4` → `video_v2.mp4`.
- ≈14:08 Regenerated E05 + E01 cover stills & cover JPGs (new number/domain); replaced E05 all 4 posts
  (media `3d93e597…`, YT thumb `d5790221…`); replaced E01 YouTube for new thumb `68675c00…` (video reused `86871199…`).
- ≈14:13 Replaced E02 all 4 posts (media `d3334ed6…`, YT thumb `a03347f2…`). Replaced E06 all 4 posts
  (media `8ab4379b…`, YT thumb `3873f818…`).
- 14:11:28–14:15:52 E03 v3 raw render finished (`episodes/s1e03/out/video_v3_hf.mp4`). Mux + replace was
  started but interrupted/stopped → **not done**.
- 14:15:52 E04 v3 render started; stopped by the user/app at ≈14:18 at 60 %. L1 never started.
  Chain log (`tmp/v3_render_all.log`, scratch):
  `START_s1e05 13:56:00 / RENDER_EXIT_s1e05=0 14:00:33 / START_s1e06 14:00:33 / RENDER_EXIT_s1e06=0 14:05:08 / START_s1e02 14:05:08 / RENDER_EXIT_s1e02=0 14:11:28 / START_s1e03 14:11:28 / RENDER_EXIT_s1e03=0 14:15:52 / START_s1e04 14:15:52 (killed)`.
- 14:18 Commits pushed: `ff359cd` (rig fix, strings, pins, enrich script, replace key fix, E01 v3 replace),
  `1e4df68` (E01 YT + E02/E05/E06 v3 replaces, refreshed covers, ledger/media/receipts).
- 14:21 Brightbean snapshot (`scheduled_posts_snapshot_2026-12-23.json`).
- 14:2x–14:3x `pipeline/check_seek_order.py` added + tested; this document + audit copy + snapshot committed.

## 5. Runbook for the remaining episodes

All commands from `kids-channel/almost-got-me` unless noted. `out/` is git-ignored: `master.wav`,
`audio_report.json`, `timing.json` exist only on this machine after a build. If missing on a clean checkout:
`python pipeline/prepare_eleven_cache.py episodes/<ep>/spec.json episodes/<ep>/audio/eleven_v2 episodes/<ep>/out`,
`python ../pipeline/studio_audio.py --spec episodes/<ep>/spec.json --work-dir episodes/<ep>/work --out-dir episodes/<ep>/out --skip-tts`,
`python pipeline/enrich_alignment.py episodes/<ep>`.

### A. Finish S1E03 (due 25 Dec)
```
ffmpeg -y -loglevel error -i episodes/s1e03/out/video_v3_hf.mp4 -i episodes/s1e03/out/master.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart episodes/s1e03/out/video_v3.mp4
ffprobe -v error -show_entries format=duration -show_entries stream=width,height -of compact episodes/s1e03/out/video_v3.mp4   # expect 1080x1920, ≈66.64 s
ffmpeg -hide_banner -nostats -i episodes/s1e03/out/video_v3.mp4 -af silencedetect=noise=-45dB:d=2.5 -f null - 2>&1 | grep -c silence_start   # expect 0
ffmpeg -hide_banner -nostats -i episodes/s1e03/out/video_v3.mp4 -vf freezedetect=n=-60dB:d=1 -an -f null - 2>&1 | grep -c freeze_start       # expect 0
cp episodes/s1e03/out/video_v3.mp4 episodes/s1e03/out/video_v2.mp4
node pipeline/replace_episode.mjs episodes/s1e03/publication.json --yes
```
(Tool note: `replace_episode.mjs` now uses a unique `RUN_STAMP` in keys; keep that. E03's covers show no
unsafe strings; they were captured on the old rig — optionally recapture `covers/still*.jpg` after the fix.)

### B. S1E04 (due 26 Dec)
```
FFMPEG_ENCODE_TIMEOUT_MS=1800000 hyperframes render . -c episodes/s1e04/hf/index.html -o episodes/s1e04/out/video_v3_hf.mp4 -f 30 -q high --workers 4
ffmpeg -y -loglevel error -i episodes/s1e04/out/video_v3_hf.mp4 -i episodes/s1e04/out/master.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart episodes/s1e04/out/video_v3.mp4
cp episodes/s1e04/out/video_v3.mp4 episodes/s1e04/out/video.mp4   # E04 publication.videoFile is out/video.mp4, NOT video_v2.mp4
node pipeline/replace_episode.mjs episodes/s1e04/publication.json --yes
```
Run renders without parallel heavy work (the 10-min encode timeout was hit once when the machine was busy).

### C. L1 (due 27 Dec 16:00, long 1920×1080, 244.26 s; render ≈15 min)
```
FFMPEG_ENCODE_TIMEOUT_MS=2400000 hyperframes render . -c episodes/l1/hf/index.html -o episodes/l1/out/video_v3_hf.mp4 -f 30 -q high --workers 4
ffmpeg -y -loglevel error -i episodes/l1/out/video_v3_hf.mp4 -i episodes/l1/out/master.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart episodes/l1/out/video_v3.mp4
cp episodes/l1/out/video_v3.mp4 episodes/l1/out/video.mp4   # L1 publication.videoFile is out/video.mp4
node pipeline/replace_episode.mjs episodes/l1/publication.json --yes   # WILL FAIL preflight until fixed, see below
```
**Known blocker for L1 replacement:** `pipeline/replace_episode.mjs` preflight hardcodes 1080×1920 and 62–85 s.
L1 is 1920×1080, 244.26 s, `format: "long"`. Port the long-format branch from `publish_episode.mjs`
(1920×1080, 240–300 s) into `replace_episode.mjs` before replacing L1. L1 covers were captured on the old rig;
recapture `covers/still*.jpg` after the fix if the legs look wrong.

### D. After each replace
Readback with Brightbean (`social_list_posts` per account, `draft,pending_approval,approved,queued,scheduled,publishing`),
confirm post ID, scheduledAt, media asset ID, YouTube thumbnail; update `ledger.csv`/`media.json`/`receipts/` (the
tool does this on success); commit + push. Check the ledger marks S1E01 Facebook `published` once confirmed.
E01 IG/TT/YT publish today at 17:00/18:00/21:00 UTC (18:00/19:00/22:00 Paris) — verify after they go out.

## 6. Evidence files
- `almost-got-me/operations/AUDIT_2026-12-23.md` — auditor report (verbatim copy).
- `almost-got-me/operations/scheduled_posts_snapshot_2026-12-23.json` — Brightbean readback, all 28 posts.
- `almost-got-me/operations/ledger.csv`, `media.json`, `receipts/` — publishing records (E01/E02/E05/E06 v3 receipts present).
- `almost-got-me/pipeline/check_seek_order.py` — seek-order test (run: `python pipeline/check_seek_order.py`).
- `almost-got-me/pipeline/enrich_alignment.py` — timing/caption generator.
- Commits: `ff359cd`, `1e4df68`, plus the commit adding this document.
